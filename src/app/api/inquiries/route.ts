import { PanelError } from '@/lib/fields';
import { baseUrl } from '@/server/api';
import { insertEnquiry, type NewEnquiry } from '@/server/enquiries';
import { MAX_FILE, sniff, type Upload } from '@/server/files';
import { looksLikeEmail, sendEnquiryAlert, sendEnquiryReceived } from '@/server/mail';
import { shrink } from '@/server/shrink';
import { limitAttempts } from '@/server/users';
import { ipOf, jsonBody, later, limitVisitor, preflight, publicly, said } from '@/server/visitors';

export const maxDuration = 60;

export { preflight as OPTIONS };

const ENDINGS = ['.pdf', '.docx', '.xlsx', '.png', '.jpg', '.jpeg', '.zip'];

function browserOf(agent: string): { device: string; browser: string } {
  const device = /tablet|ipad/i.test(agent) ? 'Tablet' : /mobile/i.test(agent) ? 'Mobile' : 'Desktop';
  const browser = /edg/i.test(agent) ? 'Edge' : /firefox|fxios/i.test(agent) ? 'Firefox' : /chrome|crios/i.test(agent) ? 'Chrome' : /safari/i.test(agent) ? 'Safari' : 'Unknown Browser';
  return { device, browser };
}

async function readFiles(form: FormData): Promise<{ key: string; upload: Upload }[]> {
  const out: { key: string; upload: Upload }[] = [];
  for (const [key, file] of form.entries()) {
    if (!(file instanceof File) || !file.name || !file.size) continue;
    const ending = /\.[a-z0-9]+$/i.exec(file.name)?.[0].toLowerCase() ?? '';
    if (!ENDINGS.includes(ending)) throw new PanelError(`File type ${ending || 'without an ending'} is not supported.`);
    if (file.size > MAX_FILE) throw new PanelError(`File ${file.name} exceeds the 4MB limit.`);
    if (out.length === 6) throw new PanelError('Send 6 files at most.');
    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = sniff(bytes, file.name);
    if (!kind) throw new PanelError(`File ${file.name} could not be read. Send it as PDF, Word, Excel, JPG, PNG or ZIP.`);
    out.push({ key, upload: { name: file.name, ...(kind.startsWith('image/') ? await shrink(bytes) : { bytes }) } });
  }
  return out;
}

/**
 * The project enquiry form on webfarmtech.com. Public, because a visitor has no
 * account. See src/server/visitors.ts for what protects it.
 */
export async function POST(req: Request): Promise<Response> {
  return publicly(req, 'Internal server error processing lead.', async () => {
    await limitVisitor(req, 'inquiry');
    let f: Record<string, unknown>;
    let form: FormData | null = null;
    if ((req.headers.get('content-type') ?? '').includes('multipart/form-data')) {
      form = await req.formData().catch(() => null);
      if (!form) throw new PanelError('The form could not be read. Send it again.');
      f = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string'));
    } else f = await jsonBody(req);

    // People never see this field, so only a robot fills it in.
    if (said(f.hp_email)) return { body: { message: 'Spam validation triggered.', success: true } };

    /** The website has sent both company_name and companyName over the years. */
    const get = (...names: string[]) => names.map((n) => said(f[n])).find(Boolean) ?? '';
    const data: NewEnquiry & Record<string, string> = {
      name: get('name'), email: get('email'), description: get('description', 'projectDescription'),
      service_required: get('service_required', 'serviceRequired', 'product') || 'Software Consultation', budget: get('budget') || 'Under ₹25,000',
      company_name: get('company_name', 'companyName'), job_title: get('job_title', 'jobTitle'), phone: get('phone'), country_code: get('country_code', 'countryCode'),
      country: get('country'), state: get('state'), city: get('city'), industry: get('industry', 'businessIndustry'), company_size: get('company_size', 'companySize'),
      required_features: get('required_features', 'requiredFeatures'), existing_website: get('existing_website', 'existingWebsite'),
      preferred_technology: get('preferred_technology', 'preferredTechnology'), preferred_timeline: get('preferred_timeline', 'preferredTimeline'),
      contact_preference: get('contact_preference', 'contactPreference'), utm_source: get('utm_source'), utm_medium: get('utm_medium'), utm_campaign: get('utm_campaign'),
      utm_term: get('utm_term'), utm_content: get('utm_content'), referral_source: get('referral_source') || (req.headers.get('referer') ?? ''),
      user_country: req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || get('country'), ip_address: ipOf(req), ...browserOf(req.headers.get('user-agent') ?? ''),
    };
    if (!data.name || !data.email || !data.description) throw new PanelError('Name, Email, and Project Description are required.');

    const files = form ? await readFiles(form) : [];
    const { id, lead_id } = await insertEnquiry(data, files);

    // The enquiry is safe by now. A mail problem is written to the log and
    // never shown to the visitor.
    const mail = {
      lead_id, name: data.name, company_name: data.company_name!, email: data.email, phone: [data.country_code, data.phone].filter(Boolean).join(' '),
      country: data.country!, service_required: data.service_required, budget: data.budget, description: data.description,
    };
    later(`Alert for ${lead_id}`, () => sendEnquiryAlert(mail, `${baseUrl(req)}/enquiries/${id}`, files.length));
    if (looksLikeEmail(data.email)) {
      later(`Confirmation for ${lead_id}`, async () => {
        // Keeps the form from being used to flood someone else's inbox.
        await limitAttempts(`confirm:${data.email.toLowerCase()}`, 3, 60);
        await sendEnquiryReceived(mail);
      });
    }
    return { status: 201, body: { message: 'Proposal request filed successfully.', success: true, lead_id, db: 'MySQL' } };
  });
}

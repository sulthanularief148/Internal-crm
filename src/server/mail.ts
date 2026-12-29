import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';

/**
 * The four emails the website forms send. They go through the Gmail account in
 * SMTP_USER and SMTP_PASS. Without those two settings nothing is sent.
 */

let mailer: Transporter | null = null;

function connect(): Transporter | null {
  const { SMTP_USER: user, SMTP_PASS: pass } = process.env;
  if (!user || !pass) return null;
  return (mailer ??= nodemailer.createTransport({ service: 'gmail', auth: { user, pass }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 }));
}

/** What a visitor typed must never turn into HTML in someone's inbox. */
export const safe = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const oneLine = (v: string, max = 160) => v.replace(/\s+/g, ' ').trim().slice(0, max);

/**
 * A visitor's words go back in an email only when they read like a name or a
 * service. Anyone can type someone else's address into the form, and a web
 * address in the "name" would turn our mail into their advert.
 */
function readsLikeName(v: string): string | null {
  const t = oneLine(v, 200);
  if (t.length > 60 || !/^[\p{L}\p{M}\p{N} .,'’&()/+-]+$/u.test(t)) return null;
  return /[\p{L}\p{N}-]\.[\p{L}\p{N}]{2,}|\/\/|\bwww\b/iu.test(t) ? null : t;
}

const greet = (name: string) => `Hello ${safe(readsLikeName(name) ?? 'there')},`;

export const looksLikeEmail = (v: string) => /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/.test(v) && v.length <= 254;

const HEAD = "font-family:'Inter Tight',Inter,Arial,sans-serif;color:#120d20;letter-spacing:-0.02em";
const P = 'margin:0 0 16px;font-size:15px;line-height:1.6;color:#4f4866';
const LINK = 'color:#6d00d1';

function page(title: string, body: string, foot: string): string {
  return `<!doctype html><html lang="en"><body style="margin:0;padding:24px 12px;background:#fbfaff">
<div style="max-width:600px;margin:0 auto;padding:32px 28px;background:#ffffff;border:1px solid #e8e5f0;border-radius:20px;font-family:Inter,Arial,sans-serif">
<h1 style="margin:0 0 20px;font-size:22px;line-height:1.3;${HEAD}">${title}</h1>
${body}
<p style="margin:28px 0 0;padding-top:18px;border-top:1px solid #e8e5f0;font-size:12px;line-height:1.6;color:#6f6786">${foot}</p>
</div></body></html>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${safe(href)}" style="display:inline-block;padding:13px 26px;border-radius:999px;background:#8800fa;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none">${label}</a></p>`;

async function send(message: { from: string; to: string; subject: string; html: string; replyTo?: string }): Promise<boolean> {
  const m = connect();
  if (!m) return false;
  await m.sendMail({ ...message, subject: oneLine(message.subject, 200) });
  return true;
}

export interface EnquiryMail {
  lead_id: string;
  name: string;
  company_name: string;
  email: string;
  phone: string;
  country: string;
  service_required: string;
  budget: string;
  description: string;
}

/** Tells the team about a new enquiry. Reply goes straight to the visitor. */
export function sendEnquiryAlert(e: EnquiryMail, link: string, files: number): Promise<boolean> {
  const rows: [string, string][] = [
    ['Name', e.name], ['Company', e.company_name], ['Email', e.email], ['Phone', e.phone], ['Country', e.country], ['Service', e.service_required], ['Budget', e.budget],
    ['Files', files ? String(files) : ''], ['Number', e.lead_id],
  ];
  const table = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:7px 16px 7px 0;color:#6f6786;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:7px 0;color:#120d20;font-weight:600">${safe(v)}</td></tr>`)
    .join('');
  return send({
    from: '"WebFarm Admin Alert" <noreply@webfarmtech.com>',
    to: 'quotes@webfarmtech.com, sales@webfarmtech.com',
    subject: `[NEW LEAD ${e.lead_id}] ${e.name} - ${e.service_required}`,
    ...(looksLikeEmail(e.email) ? { replyTo: e.email } : {}),
    html: page(
      'New enquiry from webfarmtech.com',
      `<table style="border-collapse:collapse;font-size:14px;line-height:1.5">${table}</table>
<div style="margin:20px 0 0;padding:16px 18px;background:#f5f2fe;border-radius:14px;font-size:14px;line-height:1.6;color:#120d20;white-space:pre-wrap">${safe(e.description)}</div>
${button(link, 'Open it in the panel')}`,
      'Press Reply to answer them directly.',
    ),
  });
}

export function sendEnquiryReceived(e: Pick<EnquiryMail, 'lead_id' | 'name' | 'email' | 'service_required'>): Promise<boolean> {
  const service = readsLikeName(e.service_required);
  return send({
    from: '"WebFarm Sales Team" <hello@webfarmtech.com>',
    to: e.email,
    subject: `Confirmation: We received your request [${e.lead_id}]`,
    html: page(
      'We received your request',
      `<p style="${P}">${greet(e.name)}</p>
<p style="${P}">We have received your project request${service ? ` for <b style="color:#120d20">${safe(service)}</b>` : ''}. Its reference number is <b style="color:#120d20">${e.lead_id}</b>.</p>
<p style="${P}">Our engineering team is reading your requirements and will reach out to you by email, or schedule a video call, within one business day.</p>
<p style="margin:0 0 8px;font-size:15px;font-weight:600;color:#120d20">Next steps</p>
<ul style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.7;color:#4f4866"><li>We go through the requirements and the technical architecture.</li><li>We work out the timeline and the milestones.</li><li>We offer you a time for a free call.</li></ul>
<p style="${P};margin-bottom:0">Thank you for choosing WebFarm Technovate.</p>`,
      `WebFarm Technovate LLP, Cuddalore, India and Riyadh, Saudi Arabia. <a href="mailto:info@webfarmtech.com" style="${LINK}">info@webfarmtech.com</a>`,
    ),
  });
}

export function sendConfirmSubscription(s: { name: string; email: string; link: string }): Promise<boolean> {
  return send({
    from: '"WebFarm Updates" <noreply@webfarmtech.com>',
    to: s.email,
    subject: 'Verify your newsletter subscription to WebFarm Technovate',
    html: page(
      'Confirm your subscription',
      `<p style="${P}">${greet(s.name)}</p>
<p style="${P}">Thank you for subscribing to WebFarm Technovate updates. Please confirm your email address to start receiving them.</p>
${button(s.link, 'Confirm subscription')}
<p style="margin:0 0 6px;font-size:13px;color:#6f6786">If the button does not work, open this address in your browser:</p>
<p style="margin:0;font-size:13px;line-height:1.5;word-break:break-all"><a href="${safe(s.link)}" style="${LINK}">${safe(s.link)}</a></p>`,
      'If you did not sign up for this newsletter, you can ignore this email. You will not be subscribed.',
    ),
  });
}

export function sendWelcome(s: { subscriber_id: string; name: string; email: string }): Promise<boolean> {
  return send({
    from: '"WebFarm Updates" <noreply@webfarmtech.com>',
    to: s.email,
    subject: 'Welcome to WebFarm Technovate community!',
    html: page(
      'Your subscription is confirmed',
      `<p style="${P}">${greet(s.name)}</p>
<p style="${P}">Welcome to the WebFarm Technovate community. You will now receive AI insights, custom software guides, cloud architecture walkthroughs, and updates about our products, including the Merxso ERP platform.</p>
<p style="${P};margin-bottom:0">Your subscriber number is <b style="color:#120d20">${s.subscriber_id}</b>.</p>`,
      'If you wish to unsubscribe, you can do so at any time with the unsubscribe link in our newsletters.',
    ),
  });
}

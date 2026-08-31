import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { LeadService } from '@/core/services/LeadService';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import {
  intakeCorsHeaders,
  intakePreflight,
  intakeRateLimit,
  resolveIntakeOrganizationId,
} from '@/lib/publicIntake';

// Helper to sanitize filename
function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9.-]/g, '_');
}

// Browsers preflight the cross-origin form post from webfarmtech.com.
export async function OPTIONS(req: Request) {
  return intakePreflight(req);
}

// 1. POST: Intake Form (Contact, Quote, Proposal with uploads)
//
// Public: this is the contact form on webfarmtech.com, whose visitors have no
// account and no token. It previously required a bearer token, which meant no
// inquiry from the website could ever be submitted. Protection is the origin
// allowlist, per-IP rate limiting and the hp_email honeypot below.
export async function POST(req: Request) {
  const cors = intakeCorsHeaders(req);

  const limited = intakeRateLimit(req, 'inquiry');
  if (limited) return limited;

  const tenantId = await resolveIntakeOrganizationId();
  if (tenantId === null) {
    return NextResponse.json(
      { message: 'Database connection failed.' },
      { status: 500, headers: cors },
    );
  }

  try {
    const contentType = req.headers.get('content-type') || '';
    let fields: any = {};
    let fileUrls: { [key: string]: string } = {};

    // Get telemetry from headers
    const userAgent = req.headers.get('user-agent') || '';
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const cfCountry = req.headers.get('cf-ipcountry') || '';

    // Parse Device and Browser simply from User-Agent
    let device = 'Desktop';
    if (/mobile/i.test(userAgent)) device = 'Mobile';
    else if (/tablet/i.test(userAgent)) device = 'Tablet';

    let browser = 'Unknown Browser';
    if (/chrome|crios/i.test(userAgent)) browser = 'Chrome';
    else if (/firefox|fxios/i.test(userAgent)) browser = 'Firefox';
    else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = 'Safari';
    else if (/edge|edg/i.test(userAgent)) browser = 'Edge';

    // ─── 1. Multipart Form Data (File Uploads) ──────────────────────
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      
      formData.forEach((value, key) => {
        if (typeof value === 'string') {
          fields[key] = value;
        }
      });

      if (fields.hp_email) {
        return NextResponse.json({ message: 'Spam validation triggered.', success: true }, { status: 200, headers: cors });
      }

      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const allowedExts = ['.pdf', '.docx', '.xlsx', '.png', '.jpg', '.jpeg', '.zip'];

      for (const [key, value] of formData.entries()) {
        if (value instanceof File && value.name && value.size > 0) {
          if (value.size > 100 * 1024 * 1024) {
            return NextResponse.json({ message: `File ${value.name} exceeds 100MB limit.` }, { status: 400, headers: cors });
          }

          const ext = path.extname(value.name).toLowerCase();
          if (!allowedExts.includes(ext)) {
            return NextResponse.json({ message: `File type ${ext} is not supported.` }, { status: 400, headers: cors });
          }

          const filename = `${Date.now()}-${sanitizeFilename(value.name)}`;
          const filepath = path.join(uploadDir, filename);
          const buffer = Buffer.from(await value.arrayBuffer());
          fs.writeFileSync(filepath, buffer);
          
          fileUrls[key] = `/uploads/${filename}`;
        }
      }
    } else {
      // ─── 2. Standard JSON Body ────────────────────────────────────
      fields = await req.json();
      if (fields.hp_email) {
        return NextResponse.json({ message: 'Spam validation triggered.', success: true }, { status: 200, headers: cors });
      }
    }

    // Required fields check
    const name = fields.name;
    const email = fields.email;
    const description = fields.description || fields.projectDescription || '';
    const serviceRequired = fields.service_required || fields.serviceRequired || fields.product || 'Software Consultation';

    if (!name || !email || !description) {
      return NextResponse.json({ message: 'Name, Email, and Project Description are required.' }, { status: 400, headers: cors });
    }

    // Assemble unified database payload
    const payload = {
      name,
      company_name: fields.company_name || fields.companyName || '',
      job_title: fields.job_title || fields.jobTitle || '',
      email,
      phone: fields.phone || '',
      country_code: fields.country_code || fields.countryCode || '',
      country: fields.country || '',
      state: fields.state || '',
      city: fields.city || '',
      
      service_required: serviceRequired,
      industry: fields.industry || fields.businessIndustry || '',
      company_size: fields.company_size || fields.companySize || '',
      description,
      required_features: fields.required_features || fields.requiredFeatures || '',
      existing_website: fields.existing_website || fields.existingWebsite || '',
      preferred_technology: fields.preferred_technology || fields.preferredTechnology || '',
      preferred_timeline: fields.preferred_timeline || fields.preferredTimeline || '',
      contact_preference: fields.contact_preference || fields.contactPreference || '',
      
      budget: fields.budget || 'Under ₹25,000',
      
      document_url: fileUrls.document || fileUrls.documentFile || '',
      images_url: fileUrls.images || fileUrls.imageFile || '',
      wireframes_url: fileUrls.wireframes || fileUrls.wireframeFile || '',
      
      user_country: cfCountry || fields.country || '',
      browser,
      device,
      utm_source: fields.utm_source || '',
      utm_medium: fields.utm_medium || '',
      utm_campaign: fields.utm_campaign || '',
      utm_term: fields.utm_term || '',
      utm_content: fields.utm_content || '',
      referral_source: fields.referral_source || req.headers.get('referer') || '',
      ip_address: ip
    };

    // Store in DB & Trigger Business Logic
    const result = await LeadService.processNewInquiry(tenantId, payload);

    return NextResponse.json({
      message: 'Proposal request filed successfully.',
      success: true,
      lead_id: result.lead_id,
      db: result.db
    }, { status: 201, headers: cors });

  } catch (err: any) {
    console.error('❌ POST /api/inquiries error:', err);
    return NextResponse.json({ message: 'Internal server error processing lead.' }, { status: 500, headers: cors });
  }
}

// 2. GET: List all CRM leads (Admin authentication required)
export async function GET(req: Request) {
  const auth = await authenticateTenant(req);
  if (!auth) return unauthorizedResponse();
  
  try {
    const list = await LeadService.getLeads(auth.organization_id);
    return NextResponse.json({ inquiries: list }, { status: 200 });
  } catch (err) {
    console.error('❌ GET /api/inquiries error:', err);
    return NextResponse.json({ message: 'Error querying CRM database.' }, { status: 500 });
  }
}

// 3. PATCH: Update CRM lead lifecycle (Admin authentication required)
export async function PATCH(req: Request) {
  const auth = await authenticateTenant(req);
  if (!auth) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ message: 'Lead ID is required for update.' }, { status: 400 });
    }

    const result = await LeadService.updateLead(auth.organization_id, parseInt(id), updates);

    if (result.success) {
      return NextResponse.json({ message: 'Lead updated successfully.', success: true }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Lead not found.' }, { status: 404 });
    }
  } catch (err) {
    console.error('❌ PATCH /api/inquiries error:', err);
    return NextResponse.json({ message: 'Internal server error updating lead.' }, { status: 500 });
  }
}

// 4. DELETE: Remove lead entry (Admin authentication required)
export async function DELETE(req: Request) {
  const auth = await authenticateTenant(req);
  if (!auth) return unauthorizedResponse();

  try {
    const { searchParams } = new URL(req.url);
    const idString = searchParams.get('id');

    if (!idString) {
      return NextResponse.json({ message: 'Missing lead identifier.' }, { status: 400 });
    }

    await LeadService.deleteLead(auth.organization_id, parseInt(idString));
    return NextResponse.json({ message: 'Lead deleted successfully.', success: true }, { status: 200 });
  } catch (err) {
    console.error('❌ DELETE /api/inquiries error:', err);
    return NextResponse.json({ message: 'Error removing lead from database.' }, { status: 500 });
  }
}

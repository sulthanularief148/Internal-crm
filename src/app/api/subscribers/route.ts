import { NextResponse } from 'next/server';
import { insertSubscriber, fetchSubscribersList, deleteSubscriberById } from '@/lib/db';
import { sendDoubleOptInVerification } from '@/lib/mail';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import {
  intakeCorsHeaders,
  intakePreflight,
  intakeRateLimit,
  resolveIntakeOrganizationId,
} from '@/lib/publicIntake';

// Browsers preflight the cross-origin signup post from webfarmtech.com.
export async function OPTIONS(req: Request) {
  return intakePreflight(req);
}

// 1. POST: Register new subscriber (public opt-in)
//
// Genuinely public, as the comment always claimed: a newsletter signup on the
// website has no logged-in user. It previously required a bearer token, so no
// signup from webfarmtech.com could succeed.
export async function POST(req: Request) {
  const cors = intakeCorsHeaders(req);

  const limited = intakeRateLimit(req, 'subscribe');
  if (limited) return limited;

  const tenantId = await resolveIntakeOrganizationId();
  if (tenantId === null) {
    return NextResponse.json({ message: 'Database connection failed.' }, { status: 500, headers: cors });
  }

  try {
    const { name, email, gdpr_consent } = await req.json();

    if (!name || !email) {
      return NextResponse.json({ message: 'Name and Email are required.' }, { status: 400, headers: cors });
    }

    // Save subscriber as Pending double-opt-in
    const result = await insertSubscriber(tenantId, { name, email, gdpr_consent: !!gdpr_consent });

    // Send verification email. Best-effort: the subscriber row is already
    // written, so an SMTP outage must not turn into a 500 that tells the
    // visitor their signup failed. The opt-in token stays valid for a resend.
    let verificationSent = true;
    try {
      await sendDoubleOptInVerification({
        subscriber_id: result.subscriber_id,
        name,
        email: email || '',
        opt_in_token: result.opt_in_token || ''
      });
    } catch (mailErr) {
      verificationSent = false;
      console.error(`Opt-in verification email failed for ${result.subscriber_id}:`, mailErr);
    }

    return NextResponse.json({
      message: verificationSent
        ? 'Subscription logged. Please verify your email.'
        : 'Subscription logged. Verification email could not be sent — please contact us.',
      success: true,
      subscriber_id: result.subscriber_id,
      db: result.db
    }, { status: 201, headers: cors });

  } catch (err: any) {
    console.error('❌ POST /api/subscribers error:', err);
    // Handle database UNIQUE constraint violation
    if (err.code === 'ER_DUP_ENTRY' || err.message?.includes('duplicate')) {
      return NextResponse.json({ message: 'This email is already subscribed.' }, { status: 400, headers: cors });
    }
    return NextResponse.json({ message: 'Error processing newsletter subscription.' }, { status: 500, headers: cors });
  }
}

// 2. GET: List all subscribers (Admin only)
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const list = await fetchSubscribersList(tenantId);
    return NextResponse.json({ subscribers: list }, { status: 200 });
  } catch (err) {
    console.error('❌ GET /api/subscribers error:', err);
    return NextResponse.json({ message: 'Error querying subscribers.' }, { status: 500 });
  }
}

// 3. DELETE: Remove subscriber (Admin only)
export async function DELETE(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const idString = searchParams.get('id');

    if (!idString) {
      return NextResponse.json({ message: 'Missing subscriber ID.' }, { status: 400 });
    }

    await deleteSubscriberById(tenantId, parseInt(idString));
    return NextResponse.json({ message: 'Subscriber deleted successfully.', success: true }, { status: 200 });
  } catch (err) {
    console.error('❌ DELETE /api/subscribers error:', err);
    return NextResponse.json({ message: 'Error deleting subscriber.' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { insertSubscriber, fetchSubscribersList, deleteSubscriberById } from '@/lib/db';
import { sendDoubleOptInVerification } from '@/lib/mail';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
// 1. POST: Register new subscriber (public opt-in)
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { name, email, gdpr_consent } = await req.json();

    if (!name || !email) {
      return NextResponse.json({ message: 'Name and Email are required.' }, { status: 400 });
    }

    // Save subscriber as Pending double-opt-in
    const result = await insertSubscriber(tenantId, { name, email, gdpr_consent: !!gdpr_consent });

    // Send verification email
    await sendDoubleOptInVerification({
      subscriber_id: result.subscriber_id,
      name,
      email: email || '',
      opt_in_token: result.opt_in_token || ''
    });

    return NextResponse.json({
      message: 'Subscription logged. Please verify your email.',
      success: true,
      subscriber_id: result.subscriber_id,
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/subscribers error:', err);
    // Handle database UNIQUE constraint violation
    if (err.code === 'ER_DUP_ENTRY' || err.message?.includes('duplicate')) {
      return NextResponse.json({ message: 'This email is already subscribed.' }, { status: 400 });
    }
    return NextResponse.json({ message: 'Error processing newsletter subscription.' }, { status: 500 });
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

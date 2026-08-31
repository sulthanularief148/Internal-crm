import { NextResponse } from 'next/server';
import { 
  insertCommunicationLog, fetchCommunicationLogs, deleteCommunicationLog 
} from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
// 1. GET: Fetch logs list
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const contactIdStr = searchParams.get('contact_id');

    const contactId = contactIdStr ? parseInt(contactIdStr) : undefined;
    const logs = await fetchCommunicationLogs(tenantId, contactId);

    return NextResponse.json({ logs }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/communications error:', err);
    return NextResponse.json({ message: 'Error retrieving logs.' }, { status: 500 });
  }
}

// 2. POST: Log communication activity
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { contact_id, activity_date, activity_type, summary, created_by } = data;

    if (!contact_id || !activity_date || !activity_type || !summary || !created_by) {
      return NextResponse.json({ message: 'Missing mandatory fields.' }, { status: 400 });
    }

    const result = await insertCommunicationLog(tenantId, {
      contact_id: parseInt(contact_id),
      activity_date,
      activity_type,
      summary,
      outcome: data.outcome,
      next_action: data.next_action,
      created_by
    });

    return NextResponse.json({
      message: 'Outreach activity logged successfully.',
      success: true,
      id: result.id,
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/communications error:', err);
    return NextResponse.json({ message: 'Error saving log.' }, { status: 500 });
  }
}

// 3. DELETE: Remove communication activity log
export async function DELETE(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const idStr = searchParams.get('id');

    if (!idStr) {
      return NextResponse.json({ message: 'ID is required.' }, { status: 400 });
    }

    await deleteCommunicationLog(tenantId, parseInt(idStr));
    return NextResponse.json({ message: 'Activity log deleted successfully.', success: true }, { status: 200 });

  } catch (err: any) {
    console.error('❌ DELETE /api/communications error:', err);
    return NextResponse.json({ message: 'Error deleting log.' }, { status: 500 });
  }
}

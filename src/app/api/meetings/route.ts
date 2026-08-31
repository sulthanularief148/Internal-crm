import { NextResponse } from 'next/server';
import { 
  insertMeetingNotes, fetchMeetingNotes, deleteMeetingNotes 
} from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
// 1. GET: Fetch meetings list
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const companyResearchIdStr = searchParams.get('company_research_id');

    const companyResearchId = companyResearchIdStr ? parseInt(companyResearchIdStr) : undefined;
    const meetings = await fetchMeetingNotes(tenantId, companyResearchId);

    return NextResponse.json({ meetings }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/meetings error:', err);
    return NextResponse.json({ message: 'Error retrieving meetings list.' }, { status: 500 });
  }
}

// 2. POST: Record meeting notes
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { company_research_id, meeting_date, summary } = data;

    if (!company_research_id || !meeting_date || !summary) {
      return NextResponse.json({ message: 'Missing mandatory fields.' }, { status: 400 });
    }

    const result = await insertMeetingNotes(tenantId, {
      company_research_id: parseInt(company_research_id),
      contact_id: data.contact_id ? parseInt(data.contact_id) : undefined,
      meeting_date,
      meeting_type: data.meeting_type || 'Video Meeting',
      attendees: data.attendees,
      summary,
      requirements: data.requirements,
      pain_points: data.pain_points,
      budget_notes: data.budget_notes,
      timeline: data.timeline,
      next_steps: data.next_steps,
      outcome: data.outcome
    });

    return NextResponse.json({
      message: 'Meeting notes recorded successfully.',
      success: true,
      id: result.id,
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/meetings error:', err);
    return NextResponse.json({ message: 'Error saving meeting notes.' }, { status: 500 });
  }
}

// 3. DELETE: Remove meeting notes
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

    await deleteMeetingNotes(tenantId, parseInt(idStr));
    return NextResponse.json({ message: 'Meeting notes deleted successfully.', success: true }, { status: 200 });

  } catch (err: any) {
    console.error('❌ DELETE /api/meetings error:', err);
    return NextResponse.json({ message: 'Error deleting meeting notes.' }, { status: 500 });
  }
}

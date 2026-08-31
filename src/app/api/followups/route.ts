import { NextResponse } from 'next/server';
import { 
  insertFollowup, fetchFollowups, updateFollowup, deleteFollowup 
} from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
// 1. GET: Fetch follow-ups list
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const companyResearchIdStr = searchParams.get('company_research_id');

    const companyResearchId = companyResearchIdStr ? parseInt(companyResearchIdStr) : undefined;
    const followups = await fetchFollowups(tenantId, companyResearchId);

    return NextResponse.json({ followups }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/followups error:', err);
    return NextResponse.json({ message: 'Error retrieving followups.' }, { status: 500 });
  }
}

// 2. POST: Create followup planner
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { company_research_id, followup_date } = data;

    if (!company_research_id || !followup_date) {
      return NextResponse.json({ message: 'Missing mandatory fields.' }, { status: 400 });
    }

    const result = await insertFollowup(tenantId, {
      company_research_id: parseInt(company_research_id),
      contact_id: data.contact_id ? parseInt(data.contact_id) : undefined,
      followup_date,
      priority: data.priority || 'Medium',
      notes: data.notes,
      status: data.status || 'Upcoming'
    });

    return NextResponse.json({
      message: 'Follow-up created successfully.',
      success: true,
      id: result.id,
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/followups error:', err);
    return NextResponse.json({ message: 'Error saving followup.' }, { status: 500 });
  }
}

// 3. PATCH: Update followup details or status
export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id } = data;

    if (!id) {
      return NextResponse.json({ message: 'Record ID is required.' }, { status: 400 });
    }

    const updates: any = {};
    const allowedKeys = ['followup_date', 'priority', 'notes', 'status'];

    allowedKeys.forEach(key => {
      if (data[key] !== undefined) {
        updates[key] = data[key];
      }
    });

    const result = await updateFollowup(tenantId, parseInt(id), updates);

    if (result.success) {
      return NextResponse.json({ message: 'Followup updated successfully.', success: true, db: result.db }, { status: 200 });
    } else {
      return NextResponse.json({ message: (result as any).reason || 'Followup not found.' }, { status: 404 });
    }

  } catch (err: any) {
    console.error('❌ PATCH /api/followups error:', err);
    return NextResponse.json({ message: 'Error updating followup.' }, { status: 500 });
  }
}

// 4. DELETE: Remove followup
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

    await deleteFollowup(tenantId, parseInt(idStr));
    return NextResponse.json({ message: 'Followup deleted successfully.', success: true }, { status: 200 });

  } catch (err: any) {
    console.error('❌ DELETE /api/followups error:', err);
    return NextResponse.json({ message: 'Error deleting followup.' }, { status: 500 });
  }
}

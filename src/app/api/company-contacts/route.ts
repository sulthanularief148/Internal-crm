import { NextResponse } from 'next/server';
import { 
  insertCompanyContact, fetchCompanyContacts, 
  updateCompanyContact, deleteCompanyContact 
} from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
// 1. GET: Fetch contacts list
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const researchIdStr = searchParams.get('company_research_id');

    const companyResearchId = researchIdStr ? parseInt(researchIdStr) : undefined;
    const contacts = await fetchCompanyContacts(tenantId, companyResearchId);

    return NextResponse.json({ contacts }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/company-contacts error:', err);
    return NextResponse.json({ message: 'Error retrieving contacts.' }, { status: 500 });
  }
}

// 2. POST: Create contact profile
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { company_research_id, full_name, designation } = data;

    if (!company_research_id || !full_name || !designation) {
      return NextResponse.json({ message: 'Missing mandatory fields.' }, { status: 400 });
    }

    const result = await insertCompanyContact(tenantId, {
      company_research_id: parseInt(company_research_id),
      full_name: full_name.trim(),
      designation: designation.trim(),
      email: data.email,
      phone: data.phone,
      linkedin_url: data.linkedin_url,
      notes: data.notes,
      pref_comm: data.pref_comm || 'LinkedIn',
      linkedin_stage: data.linkedin_stage || 'Connection Request',
      status: data.status || 'Active'
    });

    return NextResponse.json({
      message: 'Decision maker profile created successfully.',
      success: true,
      id: result.id,
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/company-contacts error:', err);
    return NextResponse.json({ message: 'Error saving contact.' }, { status: 500 });
  }
}

// 3. PATCH: Update contact profile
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
    const allowedKeys = [
      'full_name', 'designation', 'email', 'phone', 'linkedin_url', 
      'notes', 'pref_comm', 'linkedin_stage', 'status'
    ];

    allowedKeys.forEach(key => {
      if (data[key] !== undefined) {
        updates[key] = data[key];
      }
    });

    const result = await updateCompanyContact(tenantId, parseInt(id), updates);

    if (result.success) {
      return NextResponse.json({ message: 'Contact updated successfully.', success: true, db: result.db }, { status: 200 });
    } else {
      return NextResponse.json({ message: (result as any).reason || 'Contact not found.' }, { status: 404 });
    }

  } catch (err: any) {
    console.error('❌ PATCH /api/company-contacts error:', err);
    return NextResponse.json({ message: 'Error updating contact.' }, { status: 500 });
  }
}

// 4. DELETE: Remove contact profile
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

    await deleteCompanyContact(tenantId, parseInt(idStr));
    return NextResponse.json({ message: 'Contact deleted successfully.', success: true }, { status: 200 });

  } catch (err: any) {
    console.error('❌ DELETE /api/company-contacts error:', err);
    return NextResponse.json({ message: 'Error deleting contact.' }, { status: 500 });
  }
}

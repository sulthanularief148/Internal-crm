import { NextResponse } from 'next/server';
import { 
  insertCompanyResearch, fetchCompanyResearchList, 
  updateCompanyResearch, deleteCompanyResearch 
} from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
// 1. GET: Retrieval of researched companies list (Search, Filter, Sort, Pagination supported)
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const tier = searchParams.get('tier') || '';
    const sortBy = searchParams.get('sortBy') || 'created_at';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    let list = await fetchCompanyResearchList(tenantId);

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((c: { company_name: any; website: any; industry: any; city: any; }) => 
        (c.company_name || '').toLowerCase().includes(q) ||
        (c.website || '').toLowerCase().includes(q) ||
        (c.industry || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q)
      );
    }

    // Status filter
    if (status && status !== 'All') {
      list = list.filter((c: { status: string; }) => c.status === status);
    }

    // Tier filter
    if (tier && tier !== 'All') {
      list = list.filter((c: { tier: string; }) => c.tier === tier);
    }

    // Sorting
    list = list.sort((a: { [x: string]: string; }, b: { [x: string]: string; }) => {
      let valA = a[sortBy] || '';
      let valB = b[sortBy] || '';

      if (sortBy === 'created_at' || sortBy === 'updated_at') {
        const timeA = new Date(valA).getTime();
        const timeB = new Date(valB).getTime();
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
      }

      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();
      if (valA < valB) return sortOrder === 'desc' ? 1 : -1;
      if (valA > valB) return sortOrder === 'desc' ? -1 : 1;
      return 0;
    });

    // Pagination
    const totalCount = list.length;
    const startIndex = (page - 1) * limit;
    const paginatedList = list.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      companies: paginatedList,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit)
      }
    }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/company-research error:', err);
    return NextResponse.json({ message: 'Error retrieving company research list.' }, { status: 500 });
  }
}

// 2. POST: Create a new company research profile
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { company_name, website } = data;

    if (!company_name || !website) {
      return NextResponse.json({ message: 'Company Name and Website URL are required.' }, { status: 400 });
    }

    let cleanWebsite = website.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/i, '');

    const result = await insertCompanyResearch(tenantId, {
      company_name: company_name.trim(),
      website: cleanWebsite,
      industry: data.industry,
      tier: data.tier || 'Tier 2',
      country: data.country,
      state: data.state,
      city: data.city,
      company_size: data.company_size,
      phone: data.phone,
      email: data.email,
      linkedin_company: data.linkedin_company,
      notes: data.notes,
      status: data.status || 'Researching'
    });

    return NextResponse.json({
      message: 'Company research profile created successfully.',
      success: true,
      id: result.id,
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/company-research error:', err);
    return NextResponse.json({ message: err.message || 'Error saving company research entry.' }, { status: 500 });
  }
}

// 3. PATCH: Update an existing company research profile
export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id } = data;

    if (!id) {
      return NextResponse.json({ message: 'ID is required for modifications.' }, { status: 400 });
    }

    const updates: any = {};
    const allowedKeys = [
      'company_name', 'website', 'industry', 'tier', 'country', 'state', 'city',
      'company_size', 'phone', 'email', 'linkedin_company', 'notes', 'status'
    ];

    allowedKeys.forEach(key => {
      if (data[key] !== undefined) {
        updates[key] = data[key];
      }
    });

    const result = await updateCompanyResearch(tenantId, parseInt(id), updates);

    if (result.success) {
      return NextResponse.json({ message: 'Company research updated successfully.', success: true, db: result.db }, { status: 200 });
    } else {
      return NextResponse.json({ message: (result as any).reason || 'Company research entry not found.' }, { status: 404 });
    }
  } catch (err: any) {
    console.error('❌ PATCH /api/company-research error:', err);
    return NextResponse.json({ message: 'Error modifying company research entry.' }, { status: 500 });
  }
}

// 4. DELETE: Remove a company research profile
export async function DELETE(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const idString = searchParams.get('id');

    if (!idString) {
      return NextResponse.json({ message: 'Missing record identifier.' }, { status: 400 });
    }

    await deleteCompanyResearch(tenantId, parseInt(idString));
    return NextResponse.json({ message: 'Company research entry deleted successfully.', success: true }, { status: 200 });
  } catch (err: any) {
    console.error('❌ DELETE /api/company-research error:', err);
    return NextResponse.json({ message: 'Error removing company research entry.' }, { status: 500 });
  }
}

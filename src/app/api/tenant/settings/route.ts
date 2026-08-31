import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const { searchParams } = new URL(req.url);
  const domain = searchParams.get('domain');
  const orgId = searchParams.get('orgId');

  try {
    const pool = getPool();
    if (!pool) return NextResponse.json({ error: 'DB error' }, { status: 500 });

    let query = '';
    let params: any[] = [];

    if (domain) {
      query = 'SELECT name, logo_url, primary_color, domain FROM organizations WHERE domain = ?';
      params = [domain];
    } else if (orgId) {
      query = 'SELECT name, logo_url, primary_color, domain FROM organizations WHERE id = ?';
      params = [orgId];
    } else {
      return NextResponse.json({ error: 'Missing domain or orgId' }, { status: 400 });
    }

    const [orgs]: any = await pool.execute(query, params);
    if (orgs.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, organization: orgs[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { organization_id, domain, logo_url, primary_color } = await req.json();

    if (!organization_id) {
      return NextResponse.json({ error: 'Organization ID is required' }, { status: 400 });
    }

    const pool = getPool();
    if (!pool) return NextResponse.json({ error: 'DB error' }, { status: 500 });

    await pool.execute(
      `UPDATE organizations SET domain = ?, logo_url = ?, primary_color = ? WHERE id = ?`,
      [domain || null, logo_url || null, primary_color || '#0ea5e9', organization_id]
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Settings update error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

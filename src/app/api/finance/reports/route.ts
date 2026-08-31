import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'ALL';

    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    let query = `SELECT * FROM finance_reports ORDER BY generated_at DESC`;
    let params: any[] = [];

    if (type !== 'ALL') {
      query = `SELECT * FROM finance_reports WHERE report_type = ? ORDER BY generated_at DESC`;
      params = [type];
    }

    const [rows]: any = await pool.query(query, params);
    
    // Parse the JSON data before returning
    const formatted = rows.map((r: any) => ({
      ...r,
      data_json: JSON.parse(r.data_json)
    }));

    return NextResponse.json(formatted);
  } catch (error: any) {
    console.error('Failed to get reports:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

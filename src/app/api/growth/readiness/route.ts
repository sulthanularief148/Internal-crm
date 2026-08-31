import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: NextRequest) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const { searchParams } = new URL(req.url);
  const companyId = searchParams.get('companyId');
  const pool = getPool();
  if (!pool) return NextResponse.json({ error: 'Database not initialized' }, { status: 500 });

  try {
    let query = 'SELECT * FROM growth_sales_readiness WHERE soft_delete = FALSE';
    const params: any[] = [];
    if (companyId) {
      query += ' AND company_id = ?';
      params.push(Number(companyId));
    }
    const [rows]: any = await pool.execute(query, params);
    return NextResponse.json(companyId ? (rows[0] || null) : rows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

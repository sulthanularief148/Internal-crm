import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: NextRequest) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const pool = getPool();
  if (!pool) return NextResponse.json({ error: 'Database not initialized' }, { status: 500 });

  try {
    const [rows]: any = await pool.execute('SELECT * FROM growth_sales_assignments WHERE soft_delete = FALSE');
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

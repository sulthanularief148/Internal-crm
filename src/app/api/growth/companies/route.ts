import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    const [rows] = await pool.query('SELECT * FROM growth_companies ORDER BY id DESC');
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

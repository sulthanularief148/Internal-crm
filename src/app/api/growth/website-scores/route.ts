import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const pool = getPool();
    if (!pool) return NextResponse.json({ error: 'DB not initialized' }, { status: 500 });
    
    const { searchParams } = new URL(req.url);
    const websiteId = searchParams.get('websiteId');
    
    if (websiteId) {
       const [rows]: any = await pool.execute('SELECT * FROM growth_website_scores WHERE website_id = ?', [websiteId]);
       return NextResponse.json(rows[0] || null);
    }
    
    const [rows]: any = await pool.execute('SELECT * FROM growth_website_scores');
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

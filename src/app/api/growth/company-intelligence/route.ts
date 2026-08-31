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
    
    const [profiles]: any = await pool.execute('SELECT * FROM growth_company_profiles');
    const [scores]: any = await pool.execute('SELECT * FROM growth_company_scores');
    const [recommendations]: any = await pool.execute('SELECT * FROM growth_service_recommendations');
    
    return NextResponse.json({ profiles, scores, recommendations });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

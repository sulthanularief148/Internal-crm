import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { getPool } from '@/lib/db';

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    
    try {
        const pool = getPool();
        if (!pool) throw new Error("Database unavailable");

        const [rows] = await pool.execute(
            'SELECT * FROM company_research WHERE tenant_id = ? AND status != "Added to CRM" ORDER BY created_at DESC', 
            [auth.organization_id]
        ) as any;

        return NextResponse.json({
            success: true,
            data: rows
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

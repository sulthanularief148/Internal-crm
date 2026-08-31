import { NextResponse } from 'next/server';
import { getPool } from '../../../../lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');
    const pool = getPool();
    if (!pool) throw new Error('DB pool not initialized');

    if (companyId) {
      const [rows] = await pool.execute(`SELECT * FROM growth_audit_reports WHERE company_id = ? ORDER BY created_at DESC`, [companyId]);
      return NextResponse.json(rows);
    }

    const [rows] = await pool.execute(`SELECT * FROM growth_audit_reports ORDER BY created_at DESC LIMIT 50`);
    return NextResponse.json(rows);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const pool = getPool();
    if (!pool) throw new Error('DB pool not initialized');

    const [result] = await pool.execute(
      `INSERT INTO growth_audit_reports (company_id, website_id, report_name, overall_score, priority_level) VALUES (?, ?, ?, ?, ?)`,
      [data.companyId, data.websiteId, data.reportName, data.overallScore, data.priorityLevel]
    );

    return NextResponse.json({ id: (result as any).insertId, ...data }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

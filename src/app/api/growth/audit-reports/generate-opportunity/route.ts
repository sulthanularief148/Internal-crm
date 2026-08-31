import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { WorkflowStateMachine } from '@/modules/business/workflow/WorkflowStateMachine';

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;

    try {
        const { reportId, companyId } = await req.json();

        if (!reportId || !companyId) {
            return NextResponse.json({ success: false, error: 'reportId and companyId are required' }, { status: 400 });
        }

        const pool = getPool();
        if (!pool) throw new Error('DB pool not initialized');

        // Fetch the report to get scores/context
        const [reports] = await pool.execute(
            `SELECT * FROM growth_audit_reports WHERE id = ? AND company_id = ?`,
            [reportId, companyId]
        ) as any;

        if (reports.length === 0) {
            return NextResponse.json({ success: false, error: 'Report not found' }, { status: 404 });
        }

        const report = reports[0];

        // Trigger Workflow State Machine to create Opportunity from this Intelligence
        await WorkflowStateMachine.processIntelligenceToOpportunity(tenantId, companyId, {
            companyName: 'Company (Audit Generated)',
            websiteScore: report.overall_score,
            industry: 'General',
            technologies: 'Detected by Scan',
            companySize: 'Unknown'
        });

        return NextResponse.json({ success: true, message: 'Opportunity generation triggered successfully' });

    } catch (e: any) {
        console.error('generate-opportunity error:', e);
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

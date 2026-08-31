import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { getPool } from '@/lib/db';
import { WorkflowStateMachine } from '@/modules/business/workflow/WorkflowStateMachine';

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    
    try {
        const { companyResearchId } = await req.json();
        const pool = getPool();
        if (!pool) throw new Error("Database unavailable");

        // 1. Fetch raw company_research data
        const [[company]] = await pool.execute(
            'SELECT * FROM company_research WHERE id = ? AND tenant_id = ?', 
            [companyResearchId, auth.organization_id]
        ) as any;

        if (!company) {
            return NextResponse.json({ success: false, error: 'Company research record not found.' }, { status: 404 });
        }

        // 2. Migrate to commercial_customers (The CRM pipeline entrance)
        const now = new Date().toISOString();
        const query = `
            INSERT INTO commercial_customers (tenant_id, company_name, industry, status, website_url, created_at, updated_at)
            VALUES (?, ?, ?, 'Active', ?, ?, ?)
        `;
        
        const result = await pool.execute(query, [
            auth.organization_id, 
            company.company_name, 
            company.industry || null, 
            company.website_url || null, 
            now, 
            now
        ]) as any;

        const customerId = result[0].insertId;

        // 3. Update the research record to reflect it has been formally added to CRM
        await pool.execute(
            'UPDATE company_research SET status = ?, updated_at = ? WHERE id = ?',
            ['Added to CRM', now, companyResearchId]
        );

        // 4. Fetch gathered intelligence
        const [[audit]] = await pool.execute(
            'SELECT * FROM website_audits WHERE website_url = ? ORDER BY created_at DESC LIMIT 1',
            [company.website || company.website_url]
        ) as any;

        const aiSummary = audit && audit.ai_summary ? audit.ai_summary : 'No specific pain points identified yet.';

        // 5. Trigger the rest of the CRM Meeting / Qualification pipeline
        await WorkflowStateMachine.qualifyAndScheduleMeeting(auth.organization_id, companyResearchId, {
            painPoints: aiSummary,
            budget: 'To be discussed during Discovery',
            timeline: 'Evaluate within 30 days',
            crmCustomerId: customerId
        });

        return NextResponse.json({
            success: true,
            data: { customerId }
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

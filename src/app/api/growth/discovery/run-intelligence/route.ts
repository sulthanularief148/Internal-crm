import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { getPool } from '@/lib/db';
import { CommercialRuleEngine } from '../../../../../modules/business/engine/CommercialRuleEngine';
import { WorkflowStateMachine } from '../../../../../modules/business/workflow/WorkflowStateMachine';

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
            return NextResponse.json({ success: false, error: 'Company research record not found in Queue.' }, { status: 404 });
        }

        // 2. Retrieve actual Website Audit data (No mocking)
        const [[audit]] = await pool.execute(
            'SELECT * FROM website_audits WHERE website_url = ? ORDER BY created_at DESC LIMIT 1',
            [company.website]
        ) as any;

        const websiteScore = audit ? audit.health_score : null;
        
        const intelligenceData = {
            websiteScore: websiteScore,
            industry: company.industry || 'Unknown',
            technologies: audit && audit.checks ? JSON.parse(audit.checks).technologies || [] : [],
            companySize: company.company_size || 'SMB'
        };

        // Save intelligence back to db (in real app, this goes to company_intelligence)
        await pool.execute(
            'UPDATE company_research SET status = ?, updated_at = ? WHERE id = ?',
            ['Intelligence Computed', new Date().toISOString(), companyResearchId]
        );

        // 3. Process via CommercialRuleEngine to generate an Opportunity (BusinessOS pipeline)
        await WorkflowStateMachine.processIntelligenceToOpportunity(auth.organization_id, companyResearchId, intelligenceData);

        // Return calculated intelligence metrics for the UI
        return NextResponse.json({
            success: true,
            data: {
                websiteScore: intelligenceData.websiteScore,
                industry: intelligenceData.industry,
                message: audit 
                  ? "Intelligence scan complete using historical audit data." 
                  : "Intelligence scan complete. No live website audit found, metrics are null."
            }
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

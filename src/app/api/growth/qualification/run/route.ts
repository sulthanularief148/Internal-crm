import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;

    try {
        const { opportunityId } = await req.json();

        if (!opportunityId) {
            return NextResponse.json({ success: false, error: 'opportunityId is required' }, { status: 400 });
        }

        const pool = getPool();
        if (!pool) throw new Error('DB pool not initialized');

        // Fetch Opportunity
        const [opps] = await pool.execute(
            `SELECT * FROM opportunities WHERE id = ? AND tenant_id = ?`,
            [opportunityId, tenantId]
        ) as any;

        if (opps.length === 0) {
            return NextResponse.json({ success: false, error: 'Opportunity not found' }, { status: 404 });
        }

        const opp = opps[0];
        
        // Mark opportunity as 'Qualified'
        await pool.execute(
            `UPDATE opportunities SET stage = 'Qualified', updated_at = ? WHERE id = ?`,
            [new Date().toISOString(), opportunityId]
        );

        // Compute Lead Score (Simulated Logic)
        const totalScore = opp.confidence >= 50 ? 85 : 60; // Just an example, SQL usually > 80
        const temperature = totalScore >= 80 ? 'Very Hot' : 'Warm';
        const urgency = totalScore >= 80 ? 'Immediate' : 'Normal';

        // Push to Lead Qualification Queue (growth_lead_scores)
        await pool.execute(
            `INSERT INTO growth_lead_scores (company_id, overall_score, total_score, temperature, urgency, priority_level) 
             VALUES (?, ?, ?, ?, ?, 'High')`,
            [opp.company_research_id, totalScore, totalScore, temperature, urgency]
        );

        return NextResponse.json({ success: true, message: 'Lead successfully qualified and added to queue.' });

    } catch (e: any) {
        console.error('qualify-lead error:', e);
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

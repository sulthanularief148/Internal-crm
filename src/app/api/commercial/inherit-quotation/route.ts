import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { getPool } from '@/lib/db';

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    
    try {
        const { searchParams } = new URL(req.url);
        const companyResearchId = searchParams.get('companyResearchId');

        if (!companyResearchId) {
            return NextResponse.json({ success: false, error: 'companyResearchId is required.' }, { status: 400 });
        }

        const pool = getPool();
        if (!pool) throw new Error("Database unavailable");

        // 1. Fetch Opportunity data (for recommended_services)
        const [opps] = await pool.execute('SELECT * FROM opportunities WHERE company_research_id = ? ORDER BY id DESC LIMIT 1', [companyResearchId]) as any;
        const opportunity = opps[0];

        // 2. Fetch latest Meeting Notes (for timeline, budget)
        const [meetings] = await pool.execute('SELECT * FROM meeting_notes WHERE company_research_id = ? ORDER BY id DESC LIMIT 1', [companyResearchId]) as any;
        const meeting = meetings[0];

        // 3. Draft Quotation data based on inheritance
        const inheritedData = {
            notes: `Auto-inherited from Discovery.`,
            items: [] as any[],
            milestones: [] as any[]
        };

        if (meeting) {
            inheritedData.notes += `\nTimeline requirements: ${meeting.timeline || 'N/A'}.\nBudget discussion: ${meeting.budget_notes || 'N/A'}.`;
        }

        if (opportunity && opportunity.value) {
            // Suggest a generic item based on Opportunity Value
            inheritedData.items.push({
                service_name: 'Enterprise Package (Inherited)',
                description: `Inherited scope from Opportunity (${opportunity.name})`,
                quantity: 1,
                unit: 'Fixed',
                unit_price: opportunity.value,
                discount: 0,
                tax: 0
            });
            
            // Suggest standard milestones based on Opportunity Value
            inheritedData.milestones = [
                { description: 'Kickoff & Discovery', percentage: 30 },
                { description: 'Development & Implementation', percentage: 40 },
                { description: 'Delivery & Sign-off', percentage: 30 }
            ];
        }

        return NextResponse.json({
            success: true,
            inheritedData
        });
    } catch (error: any) {
        console.error("Error inheriting quotation:", error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}

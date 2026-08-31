import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const pool = await getPool();
    if (!pool) return NextResponse.json({ success: false, error: 'Database not initialized' }, { status: 500 });

    let metrics = {
      avgDigitalMaturity: 0,
      avgBusinessRisk: 0,
      estPipelineROI: 0,
      pendingReviews: 0
    };
    
    let recentAssessments: any[] = [];
    let topOpportunities: any[] = [];

    try {
      const [rows] = await pool.execute(`
        SELECT 
          AVG(strategic_alignment_score) as avg_maturity,
          AVG(risk_assessment_score) as avg_risk,
          SUM(estimated_roi) as total_roi,
          SUM(CASE WHEN approval_status = 'Pending' THEN 1 ELSE 0 END) as pending
        FROM growth_executive_assessments
      `) as [any[], any];
      
      if (rows.length > 0 && rows[0].avg_maturity !== null) {
        metrics.avgDigitalMaturity = Math.round(Number(rows[0].avg_maturity));
        metrics.avgBusinessRisk = Math.round(Number(rows[0].avg_risk));
        metrics.estPipelineROI = Number(rows[0].total_roi || 0);
        metrics.pendingReviews = Number(rows[0].pending || 0);
      }
    } catch (dbError) {
      console.warn("Exec assessments DB query failed.");
    }

    try {
      const [assRows] = await pool.execute(`
        SELECT id, company_id as company, created_at, 'Completed' as status
        FROM growth_executive_assessments
        ORDER BY created_at DESC
        LIMIT 3
      `) as [any[], any];
      recentAssessments = assRows;
    } catch (dbError) {
      console.warn("Recent assessments query failed.");
    }

    try {
      // Pulling from business roadmaps as opportunities
      const [oppRows] = await pool.execute(`
        SELECT id, roadmap_name as title, 'High Revenue Impact' as impact
        FROM growth_business_roadmaps
        ORDER BY target_completion_date ASC
        LIMIT 3
      `) as [any[], any];
      topOpportunities = oppRows;
    } catch (dbError) {
      console.warn("Roadmaps query failed.");
    }

    return NextResponse.json({
      success: true,
      data: {
        metrics,
        recentAssessments,
        topOpportunities
      }
    });

  } catch (error: any) {
    console.error('Exec Assessments Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

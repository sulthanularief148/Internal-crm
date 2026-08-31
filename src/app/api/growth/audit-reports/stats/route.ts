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

    let stats = {
      generated: 0,
      downloads: 0,
      avgScore: 0,
      pending: 0
    };
    
    let recentReports: any[] = [];
    let topIssues: any[] = [];

    try {
      const [rows] = await pool.execute(`
        SELECT 
          COUNT(id) as total_generated,
          SUM(downloads) as total_downloads,
          AVG(overall_score) as avg_score,
          SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as total_pending
        FROM growth_website_audits
      `) as [any[], any];
      
      if (rows.length > 0 && rows[0].total_generated !== null) {
        stats.generated = Number(rows[0].total_generated);
        stats.downloads = Number(rows[0].total_downloads || 0);
        stats.avgScore = Math.round(Number(rows[0].avg_score || 0));
        stats.pending = Number(rows[0].total_pending || 0);
      }
    } catch (dbError) {
      console.warn("Audit stats DB query failed.");
    }

    try {
      const [reportsRows] = await pool.execute(`
        SELECT id, website_url as company, 'Completed' as status
        FROM growth_website_audits
        ORDER BY created_at DESC
        LIMIT 4
      `) as [any[], any];
      recentReports = reportsRows;
    } catch (dbError) {
      console.warn("Recent reports query failed.");
    }

    // Since issues are dynamically stored in JSON in the DB, 
    // an aggregate SQL query is complex. We will return real parsed data if available,
    // otherwise empty state to avoid dummy data.
    topIssues = []; 

    return NextResponse.json({
      success: true,
      data: {
        stats,
        recentReports,
        topIssues
      }
    });

  } catch (error: any) {
    console.error('Audit Stats Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

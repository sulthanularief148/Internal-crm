import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from '@/lib/auth';

/**
 * GET /api/dashboard/summary
 * Returns all real KPIs for the Overview Dashboard in a single request.
 * Uses correct tenant scoping based on actual DB schema.
 */
export async function GET(req: Request) {
  const auth = await authenticateTenant(req);
  if (!auth) return unauthorizedResponse();
  const tenantId = auth.organization_id;

  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ error: 'DB unavailable' }, { status: 503 });
  }

  try {
    // ── 1. LEADS (table: leads, scoped by tenant_id) ─────────────────────────
    const [leadStatusRows]: any = await pool.execute(
      `SELECT status, COUNT(*) as count FROM leads WHERE tenant_id = ? GROUP BY status`,
      [tenantId]
    );
    const totalLeads = leadStatusRows.reduce((s: number, r: any) => s + Number(r.count), 0);
    const wonLeads = Number(leadStatusRows.find((r: any) => r.status === 'Won')?.count || 0);
    const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

    // Lead pipeline status for Donut
    const leadStatusBreakdown = leadStatusRows.map((r: any) => ({
      name: r.status || 'Unknown',
      value: Number(r.count),
    }));

    // Monthly lead trend (last 6 months)
    const [leadTrendRows]: any = await pool.execute(
      `SELECT DATE_FORMAT(created_at, '%b') as month, MONTH(created_at) as mnum, COUNT(*) as count
       FROM leads
       WHERE tenant_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY MONTH(created_at), DATE_FORMAT(created_at, '%b')
       ORDER BY mnum ASC`,
      [tenantId]
    );

    // ── 2. PROJECTS (table: projects, no tenant scope in current schema) ─────
    const [projectStatusRows]: any = await pool.execute(
      `SELECT status, COUNT(*) as count FROM projects GROUP BY status`
    );
    const totalProjects = projectStatusRows.reduce((s: number, r: any) => s + Number(r.count), 0);
    const activeProjects = projectStatusRows
      .filter((r: any) => r.status === 'Active' || r.status === 'In Progress' || r.status === 'active')
      .reduce((s: number, r: any) => s + Number(r.count), 0);

    const projectStatusBreakdown = projectStatusRows.map((r: any) => ({
      name: r.status || 'Unknown',
      value: Number(r.count),
    }));

    // ── 3. FINANCE INVOICES (table: finance_invoices) ────────────────────────
    const [revenueRows]: any = await pool.execute(
      `SELECT DATE_FORMAT(created_at, '%b') as month, MONTH(created_at) as mnum, SUM(grand_total) as revenue
       FROM finance_invoices
       WHERE status = 'Paid' AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY MONTH(created_at), DATE_FORMAT(created_at, '%b')
       ORDER BY mnum ASC`
    );
    const totalRevenue = revenueRows.reduce((s: number, r: any) => s + Number(r.revenue || 0), 0);

    const [outstandingRow]: any = await pool.execute(
      `SELECT COALESCE(SUM(balance), 0) as outstanding FROM finance_invoices WHERE status != 'Paid'`
    );
    const outstandingRevenue = Number(outstandingRow[0]?.outstanding || 0);

    // ── 4. BLOGS (table: blogs, scoped by tenant_id) ─────────────────────────
    let totalBlogs = 0;
    let publishedBlogs = 0;
    let totalBlogViews = 0;
    let topBlogs: any[] = [];
    try {
      const [blogRows]: any = await pool.execute(
        `SELECT id, title, slug, views, created_at FROM blogs WHERE tenant_id = ? ORDER BY views DESC`,
        [tenantId]
      );
      totalBlogs = blogRows.length;
      // No status column — all blogs are live/published
      publishedBlogs = totalBlogs;
      totalBlogViews = blogRows.reduce((s: number, r: any) => s + Number(r.views || 0), 0);
      topBlogs = blogRows.slice(0, 5).map((r: any) => ({
        title: r.title,
        slug: r.slug,
        views: Number(r.views || 0),
        status: 'Published',
      }));
    } catch (e: any) {
      console.error('Blog query error:', e.message);
    }

    // ── 5. SUBSCRIBERS (table: subscribers, no tenant scope in schema) ────────
    const [subRow]: any = await pool.execute(
      `SELECT COUNT(*) as total, SUM(double_opt_in) as verified FROM subscribers`
    );
    const totalSubscribers = Number(subRow[0]?.total || 0);
    const verifiedSubscribers = Number(subRow[0]?.verified || 0);

    // ── 6. BUILD TIMELINE (last 6 months, merge revenue + leads) ─────────────
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      return d.toLocaleString('default', { month: 'short' });
    });

    const revenueByMonth: Record<string, number> = {};
    revenueRows.forEach((r: any) => { revenueByMonth[r.month] = Number(r.revenue || 0); });
    const leadsByMonth: Record<string, number> = {};
    leadTrendRows.forEach((r: any) => { leadsByMonth[r.month] = Number(r.count || 0); });

    const timelineData = last6Months.map(m => ({
      month: m,
      revenue: revenueByMonth[m] || 0,
      leads: leadsByMonth[m] || 0,
    }));

    return NextResponse.json({
      kpis: {
        totalLeads,
        totalRevenue,
        outstandingRevenue,
        conversionRate,
        totalProjects,
        activeProjects,
        totalBlogs,
        publishedBlogs,
        totalBlogViews,
        totalSubscribers,
        verifiedSubscribers,
      },
      charts: {
        timelineData,
        leadStatusBreakdown,
        projectStatusBreakdown,
        topBlogs,
      },
    });

  } catch (error: any) {
    console.error('Dashboard summary error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

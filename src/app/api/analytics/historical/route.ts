import { NextRequest, NextResponse } from 'next/server';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

const analyticsDataClient = new BetaAnalyticsDataClient();

export async function GET(req: NextRequest) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  const { searchParams } = new URL(req.url);
  const period = searchParams.get('period') || 'week'; // day | week | month

  if (!propertyId) {
    return NextResponse.json({ success: false, error: 'GA4_PROPERTY_ID not configured', data: null }, { status: 200 });
  }

  // Date range per period
  const ranges: Record<string, { startDate: string; dimension: string }> = {
    day:   { startDate: 'today',     dimension: 'hour' },
    week:  { startDate: '7daysAgo',  dimension: 'date' },
    month: { startDate: '30daysAgo', dimension: 'date' },
  };
  const { startDate, dimension } = ranges[period] || ranges.week;

  try {
    // Run all GA4 queries in parallel
    const [trafficResponse, pagesResponse, deviceResponse] = await Promise.all([
      // 1. Traffic by day/hour
      analyticsDataClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: dimension }],
        metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
        orderBys: [{ dimension: { dimensionName: dimension }, desc: false }],
      }),
      // 2. Top pages
      analyticsDataClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: 'pagePath' }],
        metrics: [{ name: 'screenPageViews' }],
        limit: 5,
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
      }),
      // 3. Device breakdown
      analyticsDataClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: 'deviceCategory' }],
        metrics: [{ name: 'sessions' }],
      }),
    ]);

    const trafficData = (trafficResponse[0].rows || []).map((row) => {
      const label = row.dimensionValues?.[0]?.value || '';
      // Format date labels nicely
      const displayLabel = dimension === 'hour'
        ? `${label}:00`
        : label.replace(/(\d{4})(\d{2})(\d{2})/, '$3/$2');
      return {
        name: displayLabel,
        visitors: parseInt(row.metricValues?.[0]?.value || '0', 10),
        sessions: parseInt(row.metricValues?.[1]?.value || '0', 10),
        pageviews: parseInt(row.metricValues?.[2]?.value || '0', 10),
      };
    });

    const topPages = (pagesResponse[0].rows || []).map((row) => ({
      path: row.dimensionValues?.[0]?.value || '/',
      views: parseInt(row.metricValues?.[0]?.value || '0', 10),
    }));

    const deviceData = (deviceResponse[0].rows || []).map((row) => ({
      name: row.dimensionValues?.[0]?.value || 'Other',
      value: parseInt(row.metricValues?.[0]?.value || '0', 10),
    }));

    // Totals
    const totalVisitors = trafficData.reduce((s, r) => s + r.visitors, 0);
    const totalSessions = trafficData.reduce((s, r) => s + r.sessions, 0);
    const totalPageviews = trafficData.reduce((s, r) => s + r.pageviews, 0);

    return NextResponse.json({
      success: true,
      period,
      totals: { totalVisitors, totalSessions, totalPageviews },
      data: { trafficData, topPages, deviceData },
    });

  } catch (error: any) {
    console.error('GA4 historical error:', error);
    return NextResponse.json({ success: false, error: error.message, data: null }, { status: 200 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

const analyticsDataClient = new BetaAnalyticsDataClient();

export async function GET(req: NextRequest) {
  const propertyId = process.env.GA4_PROPERTY_ID;

  // GA4 not configured — return null (no fake data)
  if (!propertyId) {
    return NextResponse.json({ success: false, configured: false, activeUsers: null }, { status: 200 });
  }

  try {
    const [response] = await analyticsDataClient.runRealtimeReport({
      property: `properties/${propertyId}`,
      metrics: [{ name: 'activeUsers' }],
    });

    const activeUsers = response.rows && response.rows.length > 0
      ? parseInt(response.rows[0].metricValues![0].value || '0', 10)
      : 0;

    return NextResponse.json({ success: true, configured: true, activeUsers });

  } catch (error: any) {
    console.error('GA4 Realtime Error:', error.message);
    // Return null — never fake data
    return NextResponse.json({ success: false, configured: true, activeUsers: null, error: error.message }, { status: 200 });
  }
}

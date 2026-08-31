import { NextResponse } from 'next/server';
import { fetchBlogAnalyticsStats } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const stats = await fetchBlogAnalyticsStats(tenantId);
    return NextResponse.json(stats, { status: 200 });
  } catch (err: any) {
    console.error('❌ GET /api/blogs/analytics error:', err);
    return NextResponse.json({ message: 'Error retrieving blog analytics stats.' }, { status: 500 });
  }
}

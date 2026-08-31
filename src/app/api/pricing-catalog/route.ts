import { NextResponse } from 'next/server';
import { fetchPricingCatalog } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const catalog = await fetchPricingCatalog(tenantId);
    return NextResponse.json({ success: true, catalog });
  } catch (error: any) {
    console.error('Pricing catalog GET error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch pricing catalog', error: 'Internal server error' }, { status: 500 });
  }
}

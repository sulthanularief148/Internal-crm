import { NextResponse } from 'next/server';
import { fetchPricingCatalog } from '@/lib/db';
import { requireAuth, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await requireAuth(req);
    if (!auth) return unauthorizedResponse();
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const catalog = await fetchPricingCatalog();
    return NextResponse.json({ success: true, catalog });
  } catch (error: any) {
    console.error('Pricing catalog GET error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch pricing catalog', error: 'Internal server error' }, { status: 500 });
  }
}

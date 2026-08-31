import { NextResponse } from 'next/server';
import { SalesRecommendationRepository } from '../../../../modules/growth/repositories/SalesRecommendationRepository';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');
    if (!companyId) return NextResponse.json({ error: 'Company ID required' }, { status: 400 });

    const repo = new SalesRecommendationRepository();
    const recommendation = await repo.getLatestRecommendation(Number(companyId));
    
    return NextResponse.json(recommendation || {});
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { FinanceAutomation } from '@/core/services/FinanceAutomation';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await FinanceAutomation.generateRevenueTrend();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Failed to get revenue trend:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

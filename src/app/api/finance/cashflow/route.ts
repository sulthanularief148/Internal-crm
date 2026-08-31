import { NextResponse } from 'next/server';
import { FinanceAutomation } from '@/core/services/FinanceAutomation';
import { requireAuth, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await requireAuth(req);
    if (!auth) return unauthorizedResponse();
  try {
    const data = await FinanceAutomation.generateCashFlow();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Failed to get cashflow:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

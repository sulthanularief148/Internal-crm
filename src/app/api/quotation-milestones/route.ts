import { NextResponse } from 'next/server';
import { fetchQuotationMilestones, replaceQuotationMilestones } from '@/lib/db';
import { requireAuth, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await requireAuth(req);
    if (!auth) return unauthorizedResponse();
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const quotationId = searchParams.get('quotation_id');
    
    if (!quotationId) {
      return NextResponse.json({ success: false, message: 'quotation_id required' }, { status: 400 });
    }
    
    const milestones = await fetchQuotationMilestones(parseInt(quotationId));
    return NextResponse.json({ success: true, milestones });
  } catch (error: any) {
    console.error('Quotation Milestones GET error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch milestones', error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
    const auth = await requireAuth(req);
    if (!auth) return unauthorizedResponse();
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { quotation_id, milestones } = await req.json();
    
    if (!quotation_id || !Array.isArray(milestones)) {
      return NextResponse.json({ success: false, message: 'Invalid payload' }, { status: 400 });
    }

    const result = await replaceQuotationMilestones(quotation_id, milestones);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Quotation Milestones PUT error:', error);
    return NextResponse.json({ success: false, message: 'Failed to replace milestones', error: 'Internal server error' }, { status: 500 });
  }
}

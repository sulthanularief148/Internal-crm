import { NextResponse } from 'next/server';
import { fetchQuotations, insertQuotation, updateQuotation, getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { WorkflowStateMachine } from '../../../modules/business/workflow/WorkflowStateMachine';

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const companyResearchId = searchParams.get('company_research_id');
    
    const quotations = await fetchQuotations(tenantId, companyResearchId ? parseInt(companyResearchId) : undefined);
    return NextResponse.json({ success: true, quotations });
  } catch (error: any) {
    console.error('Quotations GET error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch quotations', error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    const result = await insertQuotation(tenantId, data);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Quotations POST error:', error);
    return NextResponse.json({ success: false, message: 'Failed to create quotation', error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    const { id, ...updates } = data;
    
    if (!id) {
      return NextResponse.json({ success: false, message: 'Quotation ID required' }, { status: 400 });
    }

    const result = await updateQuotation(tenantId, id, updates);

    // If status is updated to 'Approved', trigger SOW Draft auto-generation
    if (updates.status === 'Approved') {
        const pool = getPool();
        if (pool) {
            // Find company_research_id for this quotation to pass to workflow
            const [[quot]] = await pool.execute('SELECT company_research_id FROM quotations WHERE id = ?', [id]) as any;
            if (quot) {
                await WorkflowStateMachine.handleQuotationApproved(tenantId, quot.company_research_id, id);
            }
        }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Quotations PATCH error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update quotation', error: 'Internal server error' }, { status: 500 });
  }
}

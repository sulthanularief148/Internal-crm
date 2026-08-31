import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { WorkflowStateMachine } from '../../../modules/business/workflow/WorkflowStateMachine';

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const company_research_id = searchParams.get('company_research_id');

    const pool = getPool();
    if (!pool) return NextResponse.json({ sows: [] }, { status: 200 });

    if (id) {
      const [rows]: any = await pool.execute(`SELECT * FROM statements_of_work WHERE id = ?`, [id]);
      return NextResponse.json({ sow: rows[0] }, { status: 200 });
    }

    if (company_research_id) {
      const [rows]: any = await pool.execute(`SELECT * FROM statements_of_work WHERE company_research_id = ? ORDER BY id DESC`, [company_research_id]);
      return NextResponse.json({ sows: rows }, { status: 200 });
    }

    const [rows]: any = await pool.execute(`SELECT * FROM statements_of_work ORDER BY id DESC`);
    return NextResponse.json({ sows: rows }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/sow error:', err);
    return NextResponse.json({ message: 'Error retrieving SOWs.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { company_research_id, proposal_id, quotation_id, sow_number, prepared_by } = data;

    if (!company_research_id || !sow_number || !prepared_by) {
      return NextResponse.json({ message: 'Missing mandatory fields.' }, { status: 400 });
    }

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');

    const timestamp = new Date().toISOString();
    
    const [result]: any = await pool.execute(`
      INSERT INTO statements_of_work (
        company_research_id, proposal_id, quotation_id, sow_number, version, status,
        prepared_by, prepared_date, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 1, 'Draft', ?, ?, ?, ?)
    `, [
      company_research_id, proposal_id || null, quotation_id || null, sow_number,
      prepared_by, timestamp.split('T')[0], timestamp, timestamp
    ]);

    return NextResponse.json({
      message: 'SOW created successfully.',
      success: true,
      id: result.insertId
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/sow error:', err);
    return NextResponse.json({ message: 'Error creating SOW.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id, status, effective_date } = data;

    if (!id) return NextResponse.json({ message: 'SOW ID required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    const timestamp = new Date().toISOString();

    let query = 'UPDATE statements_of_work SET updated_at = ?';
    const params: any[] = [timestamp];

    if (status !== undefined) { query += ', status = ?'; params.push(status); }
    if (effective_date !== undefined) { query += ', effective_date = ?'; params.push(effective_date); }

    query += ' WHERE id = ?';
    params.push(id);

    await pool.execute(query, params);

    if (status === 'Approved' || status === 'Signed') {
        const [[sow]] = await pool.execute('SELECT company_research_id FROM statements_of_work WHERE id = ?', [id]) as any;
        if (sow) {
            await WorkflowStateMachine.handleSowApproved(tenantId, sow.company_research_id, id);
        }
    }

    return NextResponse.json({ message: 'SOW updated.', success: true }, { status: 200 });

  } catch (err: any) {
    console.error('❌ PATCH /api/sow error:', err);
    return NextResponse.json({ message: 'Error updating SOW.' }, { status: 500 });
  }
}

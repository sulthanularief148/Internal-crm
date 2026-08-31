import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const company_research_id = searchParams.get('company_research_id');

    const pool = getPool();
    if (!pool) return NextResponse.json({ contracts: [] }, { status: 200 });

    if (id) {
      const [rows]: any = await pool.execute(`SELECT * FROM contracts WHERE id = ?`, [id]);
      return NextResponse.json({ contract: rows[0] }, { status: 200 });
    }

    if (company_research_id) {
      const [rows]: any = await pool.execute(`SELECT * FROM contracts WHERE company_research_id = ? ORDER BY id DESC`, [company_research_id]);
      return NextResponse.json({ contracts: rows }, { status: 200 });
    }

    const [rows]: any = await pool.execute(`SELECT * FROM contracts ORDER BY id DESC`);
    return NextResponse.json({ contracts: rows }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error retrieving contracts.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { company_research_id, proposal_id, quotation_id, sow_id, contract_type, prepared_by } = data;

    if (!company_research_id || !contract_type || !prepared_by) {
      return NextResponse.json({ message: 'Missing fields.' }, { status: 400 });
    }

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    const timestamp = new Date().toISOString();
    const contract_number = `WFC-${Date.now().toString().slice(-6)}`;

    const [result]: any = await pool.execute(`
      INSERT INTO contracts (
        company_research_id, proposal_id, quotation_id, sow_id, contract_number, contract_type,
        version, status, prepared_by, prepared_date, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 1, 'Draft', ?, ?, ?, ?)
    `, [
      company_research_id, proposal_id || null, quotation_id || null, sow_id || null,
      contract_number, contract_type, prepared_by, timestamp.split('T')[0], timestamp, timestamp
    ]);

    return NextResponse.json({ success: true, id: result.insertId, contract_number }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error creating contract.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id, status, effective_date, expiry_date, version } = data;

    if (!id) return NextResponse.json({ message: 'ID required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    const timestamp = new Date().toISOString();

    let query = 'UPDATE contracts SET updated_at = ?';
    const params: any[] = [timestamp];

    if (status !== undefined) { query += ', status = ?'; params.push(status); }
    if (effective_date !== undefined) { query += ', effective_date = ?'; params.push(effective_date); }
    if (expiry_date !== undefined) { query += ', expiry_date = ?'; params.push(expiry_date); }
    if (version !== undefined) { query += ', version = ?'; params.push(version); }

    query += ' WHERE id = ?';
    params.push(id);

    await pool.execute(query, params);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error updating contract.' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const sow_id = searchParams.get('sow_id');

    if (!sow_id) return NextResponse.json({ message: 'sow_id is required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) return NextResponse.json({ milestones: [] }, { status: 200 });

    const [rows]: any = await pool.execute(`SELECT * FROM sow_milestones WHERE sow_id = ? ORDER BY sort_order ASC`, [sow_id]);
    return NextResponse.json({ milestones: rows }, { status: 200 });

  } catch (err: any) {
    return NextResponse.json({ message: 'Error retrieving SOW milestones.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { sow_id, phase_name, description, duration, start_date, end_date, dependencies, completion_criteria, sort_order } = data;

    if (!sow_id || !phase_name) return NextResponse.json({ message: 'Missing fields.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    
    const [result]: any = await pool.execute(`
      INSERT INTO sow_milestones (sow_id, phase_name, description, duration, start_date, end_date, dependencies, completion_criteria, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      sow_id, phase_name, description || '', duration || '', start_date || '', end_date || '', 
      dependencies || '', completion_criteria || '', sort_order || 0
    ]);

    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error creating SOW milestone.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id, phase_name, description, duration, start_date, end_date, dependencies, completion_criteria, sort_order } = data;

    if (!id) return NextResponse.json({ message: 'ID required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');

    let query = 'UPDATE sow_milestones SET id = id';
    const params: any[] = [];

    if (phase_name !== undefined) { query += ', phase_name = ?'; params.push(phase_name); }
    if (description !== undefined) { query += ', description = ?'; params.push(description); }
    if (duration !== undefined) { query += ', duration = ?'; params.push(duration); }
    if (start_date !== undefined) { query += ', start_date = ?'; params.push(start_date); }
    if (end_date !== undefined) { query += ', end_date = ?'; params.push(end_date); }
    if (dependencies !== undefined) { query += ', dependencies = ?'; params.push(dependencies); }
    if (completion_criteria !== undefined) { query += ', completion_criteria = ?'; params.push(completion_criteria); }
    if (sort_order !== undefined) { query += ', sort_order = ?'; params.push(sort_order); }

    query += ' WHERE id = ?';
    params.push(id);

    await pool.execute(query, params);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error updating SOW milestone.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ message: 'ID required.' }, { status: 400 });

    const pool = getPool();
    if (pool) await pool.execute(`DELETE FROM sow_milestones WHERE id = ?`, [id]);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error deleting SOW milestone.' }, { status: 500 });
  }
}

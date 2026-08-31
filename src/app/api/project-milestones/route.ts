import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const project_id = searchParams.get('project_id');

    if (!project_id) return NextResponse.json({ message: 'project_id required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) return NextResponse.json({ milestones: [] }, { status: 200 });

    const [rows]: any = await pool.execute(`SELECT * FROM project_milestones WHERE project_id = ? ORDER BY sort_order ASC`, [project_id]);
    return NextResponse.json({ milestones: rows }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error retrieving milestones.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { project_id, phase_name, description, sort_order } = data;

    if (!project_id || !phase_name) return NextResponse.json({ message: 'Missing fields.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    
    const [result]: any = await pool.execute(`
      INSERT INTO project_milestones (project_id, phase_name, description, sort_order)
      VALUES (?, ?, ?, ?)
    `, [project_id, phase_name, description || '', sort_order || 0]);

    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error creating milestone.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id, phase_name, description, status, progress, completion_date, sort_order } = data;

    if (!id) return NextResponse.json({ message: 'ID required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');

    let query = 'UPDATE project_milestones SET id = id';
    const params: any[] = [];

    if (phase_name !== undefined) { query += ', phase_name = ?'; params.push(phase_name); }
    if (description !== undefined) { query += ', description = ?'; params.push(description); }
    if (status !== undefined) { query += ', status = ?'; params.push(status); }
    if (progress !== undefined) { query += ', progress = ?'; params.push(progress); }
    if (completion_date !== undefined) { query += ', completion_date = ?'; params.push(completion_date); }
    if (sort_order !== undefined) { query += ', sort_order = ?'; params.push(sort_order); }

    query += ' WHERE id = ?';
    params.push(id);

    await pool.execute(query, params);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error updating milestone.' }, { status: 500 });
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
    if (pool) await pool.execute(`DELETE FROM project_milestones WHERE id = ?`, [id]);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error deleting milestone.' }, { status: 500 });
  }
}

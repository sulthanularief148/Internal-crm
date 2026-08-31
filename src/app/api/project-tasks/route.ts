import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const milestone_id = searchParams.get('milestone_id');

    if (!milestone_id) return NextResponse.json({ message: 'milestone_id required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) return NextResponse.json({ tasks: [] }, { status: 200 });

    const [rows]: any = await pool.execute(`SELECT * FROM project_tasks WHERE milestone_id = ? ORDER BY sort_order ASC`, [milestone_id]);
    return NextResponse.json({ tasks: rows }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error retrieving tasks.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { milestone_id, task_title, description, priority, assignee, estimated_hours, sort_order } = data;

    if (!milestone_id || !task_title) return NextResponse.json({ message: 'Missing fields.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    
    const [result]: any = await pool.execute(`
      INSERT INTO project_tasks (milestone_id, task_title, description, priority, assignee, status, estimated_hours, sort_order)
      VALUES (?, ?, ?, ?, ?, 'To Do', ?, ?)
    `, [milestone_id, task_title, description || '', priority || 'Medium', assignee || '', estimated_hours || 0, sort_order || 0]);

    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error creating task.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id, task_title, description, priority, assignee, status, estimated_hours, actual_hours, due_date, sort_order } = data;

    if (!id) return NextResponse.json({ message: 'ID required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');

    let query = 'UPDATE project_tasks SET id = id';
    const params: any[] = [];

    if (task_title !== undefined) { query += ', task_title = ?'; params.push(task_title); }
    if (description !== undefined) { query += ', description = ?'; params.push(description); }
    if (priority !== undefined) { query += ', priority = ?'; params.push(priority); }
    if (assignee !== undefined) { query += ', assignee = ?'; params.push(assignee); }
    if (status !== undefined) { query += ', status = ?'; params.push(status); }
    if (estimated_hours !== undefined) { query += ', estimated_hours = ?'; params.push(estimated_hours); }
    if (actual_hours !== undefined) { query += ', actual_hours = ?'; params.push(actual_hours); }
    if (due_date !== undefined) { query += ', due_date = ?'; params.push(due_date); }
    if (sort_order !== undefined) { query += ', sort_order = ?'; params.push(sort_order); }

    query += ' WHERE id = ?';
    params.push(id);

    await pool.execute(query, params);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error updating task.' }, { status: 500 });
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
    if (pool) await pool.execute(`DELETE FROM project_tasks WHERE id = ?`, [id]);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error deleting task.' }, { status: 500 });
  }
}

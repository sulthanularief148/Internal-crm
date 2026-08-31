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
    if (!pool) return NextResponse.json({ notes: [] }, { status: 200 });

    const [rows]: any = await pool.execute(`SELECT * FROM project_notes WHERE project_id = ? ORDER BY id DESC`, [project_id]);
    return NextResponse.json({ notes: rows }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error retrieving notes.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { project_id, note_type, content_text, created_by } = data;

    if (!project_id || !content_text) return NextResponse.json({ message: 'Missing fields.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    const timestamp = new Date().toISOString();
    
    const [result]: any = await pool.execute(`
      INSERT INTO project_notes (project_id, note_type, content_text, created_by, created_at)
      VALUES (?, ?, ?, ?, ?)
    `, [project_id, note_type || 'Internal', content_text, created_by || 'Admin', timestamp]);

    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error creating note.' }, { status: 500 });
  }
}

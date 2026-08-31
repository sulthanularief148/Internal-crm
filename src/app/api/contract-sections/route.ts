import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const contract_id = searchParams.get('contract_id');

    if (!contract_id) return NextResponse.json({ message: 'contract_id is required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) return NextResponse.json({ sections: [] }, { status: 200 });

    const [rows]: any = await pool.execute(`SELECT * FROM contract_sections WHERE contract_id = ? ORDER BY sort_order ASC`, [contract_id]);
    return NextResponse.json({ sections: rows }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error retrieving contract sections.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { contract_id, section_title, content_text, sort_order } = data;

    if (!contract_id || !section_title) return NextResponse.json({ message: 'Missing fields.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    
    const [result]: any = await pool.execute(`
      INSERT INTO contract_sections (contract_id, section_title, content_text, sort_order)
      VALUES (?, ?, ?, ?)
    `, [contract_id, section_title, content_text || '', sort_order || 0]);

    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error creating contract section.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id, section_title, content_text, sort_order } = data;

    if (!id) return NextResponse.json({ message: 'ID required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');

    let query = 'UPDATE contract_sections SET id = id';
    const params: any[] = [];

    if (section_title !== undefined) { query += ', section_title = ?'; params.push(section_title); }
    if (content_text !== undefined) { query += ', content_text = ?'; params.push(content_text); }
    if (sort_order !== undefined) { query += ', sort_order = ?'; params.push(sort_order); }

    query += ' WHERE id = ?';
    params.push(id);

    await pool.execute(query, params);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error updating contract section.' }, { status: 500 });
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
    if (pool) await pool.execute(`DELETE FROM contract_sections WHERE id = ?`, [id]);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error deleting contract section.' }, { status: 500 });
  }
}

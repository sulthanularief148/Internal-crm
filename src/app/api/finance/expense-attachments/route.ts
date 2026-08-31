import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const expenseId = searchParams.get('expense_id');

    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    let query = 'SELECT * FROM finance_expense_attachments';
    const params: any[] = [];
    
    if (expenseId) {
      query += ' WHERE expense_id = ?';
      params.push(Number(expenseId));
    }
    
    query += ' ORDER BY id DESC';
    
    const [rows] = await pool.query(query, params);
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const body = await req.json();
    const { expense_id, file_name, file_url, file_type, uploaded_by } = body;
    
    if (!expense_id || !file_name || !file_url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const uploaded_at = new Date().toISOString();
    
    const [result] = await pool.execute(
      `INSERT INTO finance_expense_attachments (
        expense_id, file_name, file_url, file_type, uploaded_by, uploaded_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [expense_id, file_name, file_url, file_type || 'application/octet-stream', uploaded_by || 'System', uploaded_at]
    );
    
    return NextResponse.json({ success: true, id: (result as any).insertId });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

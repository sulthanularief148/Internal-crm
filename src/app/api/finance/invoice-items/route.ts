import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const invoice_id = searchParams.get('invoice_id');
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    let query = 'SELECT * FROM finance_invoice_items';
    let params: any[] = [];
    if (invoice_id) {
      query += ' WHERE invoice_id = ? ORDER BY sort_order ASC';
      params.push(invoice_id);
    } else {
      query += ' ORDER BY id DESC LIMIT 100';
    }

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
    const { invoice_id, description, quantity, unit, unit_price, discount, tax, total, sort_order } = body;
    
    const created_at = new Date().toISOString();
    
    const [result] = await pool.execute(
      `INSERT INTO finance_invoice_items (
        invoice_id, description, quantity, unit, unit_price, discount, tax, total, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoice_id, description, quantity || 1, unit || 'hrs', unit_price || 0, discount || 0, 
        tax || 0, total || 0, sort_order || 0, created_at
      ]
    );
    
    return NextResponse.json({ success: true, id: (result as any).insertId });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

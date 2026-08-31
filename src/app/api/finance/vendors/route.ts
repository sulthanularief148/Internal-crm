import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const [rows] = await pool.query('SELECT * FROM finance_vendors ORDER BY id DESC');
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
    const { vendor_name, company, contact_name, email, phone, address, tax_number, payment_terms, notes } = body;
    
    const created_at = new Date().toISOString();
    
    const [result] = await pool.execute(
      `INSERT INTO finance_vendors (
        vendor_name, company, contact_name, email, phone, address, tax_number, payment_terms, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [vendor_name, company || null, contact_name || null, email || null, phone || null, address || null, tax_number || null, payment_terms || null, notes || null, created_at]
    );
    
    return NextResponse.json({ success: true, id: (result as any).insertId });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

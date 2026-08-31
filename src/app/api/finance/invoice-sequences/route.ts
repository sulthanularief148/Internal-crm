import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const body = await req.json();
    const { prefix = 'WF-INV-' } = body;
    const year = new Date().getFullYear().toString();
    const last_updated = new Date().toISOString();
    
    // Check if sequence exists for this year
    const [rows] = await pool.query<any[]>(
      'SELECT id, next_number FROM finance_invoice_sequences WHERE prefix = ? AND year = ?',
      [prefix, year]
    );
    
    let nextNumber = 1;
    
    if (rows.length === 0) {
      await pool.execute(
        `INSERT INTO finance_invoice_sequences (prefix, year, next_number, last_updated) VALUES (?, ?, ?, ?)`,
        [prefix, year, 2, last_updated]
      );
    } else {
      nextNumber = rows[0].next_number;
      await pool.execute(
        `UPDATE finance_invoice_sequences SET next_number = next_number + 1, last_updated = ? WHERE id = ?`,
        [last_updated, rows[0].id]
      );
    }
    
    const formattedNumber = `${prefix}${year}-${nextNumber.toString().padStart(4, '0')}`;
    
    return NextResponse.json({ success: true, invoice_number: formattedNumber });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

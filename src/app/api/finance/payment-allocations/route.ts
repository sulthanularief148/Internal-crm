import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const paymentId = searchParams.get('payment_id');
    const invoiceId = searchParams.get('invoice_id');

    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    let query = 'SELECT * FROM finance_payment_allocations';
    const params: any[] = [];
    
    if (paymentId) {
      query += ' WHERE payment_id = ?';
      params.push(Number(paymentId));
    } else if (invoiceId) {
      query += ' WHERE invoice_id = ?';
      params.push(Number(invoiceId));
    }
    
    query += ' ORDER BY id DESC';
    
    const [rows] = await pool.query(query, params);
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

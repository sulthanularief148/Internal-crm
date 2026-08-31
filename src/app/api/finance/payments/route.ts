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
    
    const [rows] = await pool.query('SELECT * FROM finance_payment_transactions ORDER BY id DESC');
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
    const { 
      allocations = [],
      invoice_id, customer_id, project_id, amount, currency, method_id, 
      payment_date, reference_number, bank_reference, attachments, status, notes
    } = body;
    
    // Normalize single invoice_id into allocations array if present
    const finalAllocations = [...allocations];
    if (invoice_id && finalAllocations.length === 0) {
      finalAllocations.push({ invoice_id, amount });
    }

    const created_at = new Date().toISOString();
    
    // We will use a transaction to ensure both payment and invoice update succeed
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      const [result] = await connection.execute(
        `INSERT INTO finance_payment_transactions (
          invoice_id, customer_id, project_id, amount, currency, method_id, 
          payment_date, reference_number, bank_reference, status, notes, attachments, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          invoice_id || null, customer_id || null, project_id || null, amount, currency || 'USD', 
          method_id, payment_date || created_at, reference_number, bank_reference || null, status || 'Completed', 
          notes || null, attachments || null, created_at
        ]
      );
      
      const insertId = (result as any).insertId;

      // Handle allocations
      if (finalAllocations.length > 0 && (status === 'Completed' || status === 'Partially Paid')) {
        for (const alloc of finalAllocations) {
          if (!alloc.invoice_id || !alloc.amount) continue;

          // Record Allocation
          await connection.execute(
            `INSERT INTO finance_payment_allocations (payment_id, invoice_id, amount_allocated, created_at)
             VALUES (?, ?, ?, ?)`,
             [insertId, alloc.invoice_id, alloc.amount, created_at]
          );

          // Update the invoice
          const [invoiceRows]: any = await connection.query(
            'SELECT paid_amount, balance FROM finance_invoices WHERE id = ?',
            [alloc.invoice_id]
          );
          
          if (invoiceRows.length > 0) {
            const inv = invoiceRows[0];
            const newPaid = Number(inv.paid_amount) + Number(alloc.amount);
            const newBalance = Math.max(0, Number(inv.balance) - Number(alloc.amount));
            const newStatus = newBalance <= 0 ? 'Paid' : 'Partially Paid';
            
            await connection.execute(
              `UPDATE finance_invoices SET paid_amount = ?, balance = ?, status = ?, updated_at = ? WHERE id = ?`,
              [newPaid, newBalance, newStatus, created_at, alloc.invoice_id]
            );
          }
        }
      }

      // Record Audit Log
      await connection.execute(
        `INSERT INTO finance_payment_audit_logs (
          transaction_id, action, previous_status, new_status, performed_by, comments, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          insertId, 'PAYMENT_RECORDED', null, status || 'Completed', 'System', 'Payment recorded via portal', created_at
        ]
      );
      
      await connection.commit();
      return NextResponse.json({ success: true, id: insertId });
    } catch (err: any) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

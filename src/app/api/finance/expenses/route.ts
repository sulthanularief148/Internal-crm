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
    
    // Join with vendors and categories for easier display
    const query = `
      SELECT e.*, v.vendor_name, c.name as category_name
      FROM finance_expenses e
      LEFT JOIN finance_vendors v ON e.vendor_id = v.id
      LEFT JOIN finance_expense_categories c ON e.category_id = c.id
      ORDER BY e.id DESC
    `;
    
    const [rows] = await pool.query(query);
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
      vendor_id, category_id, project_id, department, currency, amount, tax_amount, 
      payment_status, expense_date, description, reference_number, notes, status 
    } = body;
    
    const created_at = new Date().toISOString();
    const expense_number = `EXP-${Math.floor(100000 + Math.random() * 900000)}`;
    
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      const [result] = await connection.execute(
        `INSERT INTO finance_expenses (
          expense_number, vendor_id, category_id, project_id, department, currency, amount, tax_amount, 
          payment_status, expense_date, description, reference_number, notes, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          expense_number, vendor_id || null, category_id || null, project_id || null, department || null, 
          currency || 'USD', amount, tax_amount || 0, payment_status || 'Unpaid', expense_date || created_at, 
          description, reference_number || null, notes || null, status || 'Submitted', created_at, created_at
        ]
      );
      
      const insertId = (result as any).insertId;
      
      // Auto-record audit log
      await connection.execute(
        `INSERT INTO finance_expense_audit_logs (
          expense_id, action, new_status, performed_by, comments, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [insertId, 'EXPENSE_CREATED', status || 'Submitted', 'System', 'Expense recorded automatically', created_at]
      );
      
      await connection.commit();
      return NextResponse.json({ success: true, id: insertId, expense_number });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

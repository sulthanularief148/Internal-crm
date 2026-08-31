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
    
    const [rows] = await pool.query('SELECT * FROM finance_invoices ORDER BY id DESC');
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
      invoice_number, company_id, project_id, contract_id, quotation_id, 
      status, issue_date, due_date, currency, subtotal, tax, discount, 
      grand_total, paid_amount, balance, pdf_path 
    } = body;
    
    const created_at = new Date().toISOString();
    
    const [result] = await pool.execute(
      `INSERT INTO finance_invoices (
        invoice_number, company_id, project_id, contract_id, quotation_id, 
        status, issue_date, due_date, currency, subtotal, tax, discount, 
        grand_total, paid_amount, balance, pdf_path, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoice_number, company_id || null, project_id || null, contract_id || null, quotation_id || null,
        status || 'Draft', issue_date || null, due_date || null, currency || 'USD', subtotal || 0, tax || 0, discount || 0,
        grand_total || 0, paid_amount || 0, balance || 0, pdf_path || null, created_at, created_at
      ]
    );
    
    return NextResponse.json({ success: true, id: (result as any).insertId });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const body = await req.json();
    const { 
      id, invoice_number, company_id, project_id, contract_id, quotation_id, 
      status, issue_date, due_date, currency, subtotal, tax, discount, 
      grand_total, paid_amount, balance, pdf_path 
    } = body;
    
    const updated_at = new Date().toISOString();
    
    await pool.execute(
      `UPDATE finance_invoices SET 
        invoice_number = ?, company_id = ?, project_id = ?, contract_id = ?, quotation_id = ?, 
        status = ?, issue_date = ?, due_date = ?, currency = ?, subtotal = ?, tax = ?, discount = ?, 
        grand_total = ?, paid_amount = ?, balance = ?, pdf_path = ?, updated_at = ?
       WHERE id = ?`,
      [
        invoice_number, company_id || null, project_id || null, contract_id || null, quotation_id || null,
        status || 'Draft', issue_date || null, due_date || null, currency || 'USD', subtotal || 0, tax || 0, discount || 0,
        grand_total || 0, paid_amount || 0, balance || 0, pdf_path || null, updated_at, id
      ]
    );
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

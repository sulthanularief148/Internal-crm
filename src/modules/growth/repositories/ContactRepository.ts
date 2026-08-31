import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export class ContactRepository {
  async create(data: any): Promise<number> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const createdAt = new Date().toISOString();
    
    const [result]: any = await pool.execute(
      `INSERT INTO growth_contacts (uuid, company_id, first_name, last_name, title, email, phone, linkedin_url, is_primary, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuid, 
        data.companyId, 
        data.firstName || null, 
        data.lastName || null, 
        data.title || null, 
        data.email || null, 
        data.phone || null,
        data.linkedinUrl || null,
        data.isPrimary ? 1 : 0,
        createdAt,
        createdAt
      ]
    );
    return result.insertId;
  }

  async findByEmail(email: string): Promise<any> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const [rows]: any = await pool.execute(`SELECT * FROM growth_contacts WHERE email = ? AND status != 'Deleted'`, [email]);
    return rows[0] || null;
  }
}

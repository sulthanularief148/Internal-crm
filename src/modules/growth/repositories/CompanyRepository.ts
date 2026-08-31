import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export class CompanyRepository {
  async create(data: any): Promise<number> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const createdAt = new Date().toISOString();
    
    const [result]: any = await pool.execute(
      `INSERT INTO growth_companies (uuid, company_name, domain, industry, phone, address, source_connector, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuid, 
        data.companyName, 
        data.domain || null, 
        data.industry || null, 
        data.phone || null, 
        data.address || null, 
        data.sourceConnector || 'Manual',
        createdAt,
        createdAt
      ]
    );
    return result.insertId;
  }

  async findByDomain(domain: string): Promise<any> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const [rows]: any = await pool.execute(`SELECT * FROM growth_companies WHERE domain = ? AND status != 'Deleted'`, [domain]);
    return rows[0] || null;
  }
}

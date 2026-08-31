import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export class LeadRepository {
  async create(data: any): Promise<number> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const createdAt = new Date().toISOString();
    
    const [result]: any = await pool.execute(
      `INSERT INTO growth_leads (uuid, company_id, lead_stage, lead_score, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        uuid, 
        data.companyId, 
        data.leadStage || 'Discovered', 
        data.leadScore || 0,
        createdAt,
        createdAt
      ]
    );
    return result.insertId;
  }

  async updateStage(leadId: number, stage: string): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    const updatedAt = new Date().toISOString();
    
    await pool.execute(`UPDATE growth_leads SET lead_stage = ?, updated_at = ? WHERE id = ?`, [stage, updatedAt, leadId]);
  }

  async findByCompanyId(companyId: number): Promise<any> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const [rows]: any = await pool.execute(`SELECT * FROM growth_leads WHERE company_id = ? AND lead_stage != 'Archived'`, [companyId]);
    return rows[0] || null;
  }
}

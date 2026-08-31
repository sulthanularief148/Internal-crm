import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export type GrowthActivityType = 
  | 'Imported'
  | 'Normalized'
  | 'Updated'
  | 'Skipped'
  | 'Rejected'
  | 'Duplicate Found'
  | 'Lead Created'
  | 'Contact Created'
  | 'Company Created';

export class AuditService {
  async logActivity(
    companyId: number | null, 
    contactId: number | null, 
    activityType: GrowthActivityType, 
    description: string,
    importSessionId?: number
  ): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const createdAt = new Date().toISOString();
    
    // For now we use the existing growth_activity_logs structure or assume it accepts these fields
    // Adding a fallback if importSessionId is not in the schema
    await pool.execute(
      `INSERT INTO growth_activity_logs (uuid, company_id, contact_id, activity_type, description, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        uuid,
        companyId,
        contactId,
        activityType,
        description + (importSessionId ? ` [Session: ${importSessionId}]` : ''),
        createdAt,
        createdAt
      ]
    );
  }
}

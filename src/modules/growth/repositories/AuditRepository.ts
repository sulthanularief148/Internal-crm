import { getPool } from '@/lib/db';

export interface WebsiteAuditData {
  lead_id: string | null;
  website_url: string;
  health_score: number;
  scores: string; // JSON string
  checks: string; // JSON string
  ai_summary: string;
  ai_recommendations: string; // JSON string
}

export class AuditRepository {
  static async insertAudit(tenantId: number, data: WebsiteAuditData) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
      try {
        const query = `
          INSERT INTO website_audits (lead_id, website_url, health_score, scores, checks, ai_summary, ai_recommendations, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result]: any = await activePool.execute(query, [
          data.lead_id || null, data.website_url, data.health_score,
          data.scores, data.checks, data.ai_summary, data.ai_recommendations, timestamp
        ]);
        return { success: true, id: result.insertId, db: 'MySQL' };
      } catch (err) {
        console.error('MySQL website_audits insert failed:', err);
      }
    }
    throw new Error("Database connection failed or mock disabled");
  }

  static async fetchAuditsList(tenantId: number) {
    const activePool = getPool();
    if (activePool) {
      try {
        const [rows] = await activePool.execute('SELECT * FROM website_audits ORDER BY created_at DESC');
        return rows;
      } catch (err) {
        console.error('MySQL fetchAuditsList failed:', err);
      }
    }
    throw new Error("Database connection failed or mock disabled");
  }
}

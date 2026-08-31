import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { WebsiteAssessmentDTO, Finding } from '../models/WebsiteIntelligenceDTO';

export class WebsiteIntelligenceRepository {
  async getOrCreateProfile(companyId: number, websiteUrl: string): Promise<number> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');

    const [existing]: any = await pool.execute(
      'SELECT id FROM growth_website_profiles WHERE company_id = ? AND website_url = ?',
      [companyId, websiteUrl]
    );

    if (existing && existing.length > 0) {
      const now = new Date().toISOString();
      await pool.execute(
        'UPDATE growth_website_profiles SET last_scanned_at = ?, updated_at = ? WHERE id = ?',
        [now, now, existing[0].id]
      );
      return existing[0].id;
    }

    const uuid = uuidv4();
    const now = new Date().toISOString();
    const [result]: any = await pool.execute(
      `INSERT INTO growth_website_profiles (uuid, company_id, website_url, last_scanned_at, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [uuid, companyId, websiteUrl, now, now, now]
    );

    return result.insertId;
  }

  async saveScores(websiteId: number, dto: WebsiteAssessmentDTO): Promise<void> {
    const pool = getPool();
    if (!pool) return;

    const uuid = uuidv4();
    const now = new Date().toISOString();

    const [existing]: any = await pool.execute('SELECT id FROM growth_website_scores WHERE website_id = ?', [websiteId]);

    if (existing && existing.length > 0) {
      await pool.execute(
        `UPDATE growth_website_scores SET 
          seo_score = ?, performance_score = ?, accessibility_score = ?, 
          security_score = ?, business_score = ?, technical_score = ?, 
          overall_score = ?, priority = ?, updated_at = ? WHERE website_id = ?`,
        [
          dto.seo.score, dto.performance.score, dto.accessibility.score,
          dto.security.score, dto.businessUX.score, dto.technical.score,
          dto.overallScore, dto.priority, now, websiteId
        ]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_website_scores 
          (uuid, website_id, seo_score, performance_score, accessibility_score, 
           security_score, business_score, technical_score, overall_score, priority, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uuid, websiteId, dto.seo.score, dto.performance.score, dto.accessibility.score,
          dto.security.score, dto.businessUX.score, dto.technical.score, dto.overallScore,
          dto.priority, now, now
        ]
      );
    }
  }

  async saveAssessments(websiteId: number, dto: WebsiteAssessmentDTO): Promise<void> {
    const pool = getPool();
    if (!pool) return;

    await pool.execute('DELETE FROM growth_website_assessments WHERE website_id = ?', [websiteId]);

    const categories = ['seo', 'performance', 'accessibility', 'security', 'businessUX', 'technical'] as const;

    for (const category of categories) {
      const assessment = dto[category];
      const uuid = uuidv4();
      const now = new Date().toISOString();
      await pool.execute(
        `INSERT INTO growth_website_assessments (uuid, website_id, category, score, confidence, raw_data, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuid, websiteId, category, assessment.score, assessment.confidence, JSON.stringify(assessment), now, now]
      );
    }
  }

  async saveFindingsAndRecommendations(websiteId: number, dto: WebsiteAssessmentDTO): Promise<void> {
    const pool = getPool();
    if (!pool) return;

    await pool.execute('DELETE FROM growth_website_findings WHERE website_id = ?', [websiteId]);
    await pool.execute('DELETE FROM growth_website_recommendations WHERE website_id = ?', [websiteId]);

    const categories = ['seo', 'performance', 'accessibility', 'security', 'businessUX', 'technical'] as const;

    for (const category of categories) {
      const assessment = dto[category];
      const now = new Date().toISOString();

      for (const finding of assessment.findings) {
        await pool.execute(
          `INSERT INTO growth_website_findings (uuid, website_id, category, finding_type, message, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [uuidv4(), websiteId, category, finding.type, finding.message, now, now]
        );
      }

      for (const warning of assessment.warnings) {
        await pool.execute(
          `INSERT INTO growth_website_findings (uuid, website_id, category, finding_type, message, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [uuidv4(), websiteId, category, 'Warning', warning, now, now]
        );
      }

      for (const rec of assessment.recommendations) {
        await pool.execute(
          `INSERT INTO growth_website_recommendations (uuid, website_id, category, recommendation, priority, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [uuidv4(), websiteId, category, rec, dto.priority, now, now]
        );
      }
    }
  }

  async getWebsiteRules(category: string): Promise<any[]> {
    const pool = getPool();
    if (!pool) return [];
    const [rules]: any = await pool.execute('SELECT * FROM growth_website_rules WHERE category = ? AND status = ?', [category, 'Active']);
    return rules;
  }
}

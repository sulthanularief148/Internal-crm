import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { CompanyIntelligenceDTO } from '../models/CompanyIntelligenceDTO';

export class CompanyIntelligenceRepository {
  async saveProfile(companyId: number, dto: CompanyIntelligenceDTO): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const createdAt = new Date().toISOString();

    // Check if profile exists
    const [existing]: any = await pool.execute(
      'SELECT id FROM growth_company_profiles WHERE company_id = ?',
      [companyId]
    );

    if (existing && existing.length > 0) {
      await pool.execute(
        `UPDATE growth_company_profiles SET 
          business_type = ?, industry = ?, sub_industry = ?, company_size = ?,
          estimated_digital_maturity = ?, business_category = ?, priority = ?,
          confidence = ?, risk_level = ?, notes = ?, updated_at = ?
         WHERE company_id = ?`,
        [
          dto.businessType || null, dto.industry || null, dto.subIndustry || null,
          dto.companySize || null, dto.estimatedDigitalMaturity || null,
          dto.businessCategory || null, dto.priority || null, dto.confidence || 0,
          dto.riskLevel || null, dto.notes || null, createdAt, companyId
        ]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_company_profiles 
          (uuid, company_id, business_type, industry, sub_industry, company_size,
           estimated_digital_maturity, business_category, priority, confidence,
           risk_level, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uuid, companyId, dto.businessType || null, dto.industry || null,
          dto.subIndustry || null, dto.companySize || null,
          dto.estimatedDigitalMaturity || null, dto.businessCategory || null,
          dto.priority || null, dto.confidence || 0, dto.riskLevel || null,
          dto.notes || null, createdAt, createdAt
        ]
      );
    }
  }

  async saveScores(companyId: number, professionalScore: number, digitalPresenceScore: number, totalScore: number): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const createdAt = new Date().toISOString();

    const [existing]: any = await pool.execute('SELECT id FROM growth_company_scores WHERE company_id = ?', [companyId]);

    if (existing && existing.length > 0) {
      await pool.execute(
        `UPDATE growth_company_scores SET professional_score = ?, digital_presence_score = ?, total_score = ?, updated_at = ? WHERE company_id = ?`,
        [professionalScore, digitalPresenceScore, totalScore, createdAt, companyId]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_company_scores (uuid, company_id, professional_score, digital_presence_score, total_score, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuid, companyId, professionalScore, digitalPresenceScore, totalScore, createdAt, createdAt]
      );
    }
  }

  async saveRecommendations(companyId: number, services: string[]): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    // Clear old recommendations
    await pool.execute('DELETE FROM growth_service_recommendations WHERE company_id = ?', [companyId]);

    if (!services || services.length === 0) return;

    const createdAt = new Date().toISOString();
    
    for (const service of services) {
      const uuid = uuidv4();
      await pool.execute(
        `INSERT INTO growth_service_recommendations (uuid, company_id, service_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
        [uuid, companyId, service, createdAt, createdAt]
      );
    }
  }

  async getBusinessRules(ruleType: string): Promise<any[]> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    const [rules]: any = await pool.execute('SELECT * FROM growth_business_rules WHERE rule_type = ? AND status = ?', [ruleType, 'Active']);
    return rules;
  }

  async logEnrichment(companyId: number, action: string, details: string): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const createdAt = new Date().toISOString();

    await pool.execute(
      `INSERT INTO growth_enrichment_logs (uuid, company_id, action, details, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
      [uuid, companyId, action, details, createdAt, createdAt]
    );
  }
}

import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { OpportunityDTO } from '../models/OpportunityIntelligenceDTO';

export class OpportunityRepository {
  async saveOpportunity(companyId: number, dto: OpportunityDTO): Promise<number> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');

    const uuid = uuidv4();
    const now = new Date().toISOString();

    const [existing]: any = await pool.execute(
      'SELECT id FROM growth_opportunities WHERE company_id = ? AND soft_delete = FALSE',
      [companyId]
    );

    let opportunityId: number;

    if (existing && existing.length > 0) {
      opportunityId = existing[0].id;
      await pool.execute(
        'UPDATE growth_opportunities SET opportunity_name = ?, stage = ?, updated_at = ? WHERE id = ?',
        [dto.opportunityName, dto.stage, now, opportunityId]
      );
    } else {
      const [result]: any = await pool.execute(
        `INSERT INTO growth_opportunities (uuid, company_id, opportunity_name, stage, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uuid, companyId, dto.opportunityName, dto.stage, now, now]
      );
      opportunityId = result.insertId;
    }

    await this.saveScore(opportunityId, dto);
    await this.saveNextAction(opportunityId, dto);

    // Save history
    await pool.execute(
      `INSERT INTO growth_opportunity_history (uuid, opportunity_id, event_type, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
      [uuidv4(), opportunityId, 'Opportunity Evaluated', 'Opportunity Engine updated the opportunity profile.', now, now]
    );

    return opportunityId;
  }

  private async saveScore(opportunityId: number, dto: OpportunityDTO) {
    const pool = getPool();
    if (!pool) return;
    const now = new Date().toISOString();

    const [existing]: any = await pool.execute('SELECT id FROM growth_opportunity_scores WHERE opportunity_id = ?', [opportunityId]);

    const { opportunityScore, priority, salesReadiness } = dto.score.data;

    if (existing && existing.length > 0) {
      await pool.execute(
        `UPDATE growth_opportunity_scores SET 
          opportunity_score = ?, priority = ?, confidence = ?, sales_readiness = ?, overall_risk = ?, updated_at = ? 
         WHERE opportunity_id = ?`,
        [opportunityScore, priority, dto.score.confidence, salesReadiness, dto.risk.data.overallRisk, now, opportunityId]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_opportunity_scores 
          (uuid, opportunity_id, opportunity_score, priority, confidence, sales_readiness, overall_risk, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), opportunityId, opportunityScore, priority, dto.score.confidence, salesReadiness, dto.risk.data.overallRisk, now, now]
      );
    }
  }

  private async saveNextAction(opportunityId: number, dto: OpportunityDTO) {
    const pool = getPool();
    if (!pool) return;
    const now = new Date().toISOString();

    await pool.execute('DELETE FROM growth_next_actions WHERE opportunity_id = ?', [opportunityId]);

    const { actionType, priority, reason, deadline } = dto.nextAction.data;

    await pool.execute(
      `INSERT INTO growth_next_actions (uuid, opportunity_id, action_type, reason, priority, deadline, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [uuidv4(), opportunityId, actionType, reason, priority, deadline, now, now]
    );
  }

  async getOpportunityRules(category: string): Promise<any[]> {
    const pool = getPool();
    if (!pool) return [];
    const [rules]: any = await pool.execute('SELECT * FROM growth_opportunity_rules WHERE category = ? AND status = ?', [category, 'Active']);
    return rules;
  }
}

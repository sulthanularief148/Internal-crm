import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { LeadQualificationDTO } from '../models/LeadQualificationDTO';

export class LeadQualificationRepository {
  async saveQualification(companyId: number, dto: LeadQualificationDTO): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');

    const uuid = uuidv4();
    const now = new Date().toISOString();

    // 1. Lead Score
    const [existingScore]: any = await pool.execute('SELECT id FROM growth_lead_scores WHERE company_id = ?', [companyId]);
    if (existingScore && existingScore.length > 0) {
      await pool.execute(
        `UPDATE growth_lead_scores SET total_score = ?, temperature = ?, urgency = ?, updated_at = ? WHERE company_id = ?`,
        [dto.score.data.totalScore, dto.score.data.temperature, dto.score.data.urgency, now, companyId]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_lead_scores (uuid, company_id, total_score, temperature, urgency, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), companyId, dto.score.data.totalScore, dto.score.data.temperature, dto.score.data.urgency, now, now]
      );
    }

    // 2. Sales Readiness
    const [existingReadiness]: any = await pool.execute('SELECT id FROM growth_sales_readiness WHERE company_id = ?', [companyId]);
    if (existingReadiness && existingReadiness.length > 0) {
      await pool.execute(
        `UPDATE growth_sales_readiness SET readiness_score = ?, readiness_level = ?, updated_at = ? WHERE company_id = ?`,
        [dto.readiness.data.readinessScore, dto.readiness.data.readinessLevel, now, companyId]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_sales_readiness (uuid, company_id, readiness_score, readiness_level, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), companyId, dto.readiness.data.readinessScore, dto.readiness.data.readinessLevel, now, now]
      );
    }

    // 3. Engagement Strategy
    const [existingStrategy]: any = await pool.execute('SELECT id FROM growth_engagement_strategies WHERE company_id = ?', [companyId]);
    if (existingStrategy && existingStrategy.length > 0) {
      await pool.execute(
        `UPDATE growth_engagement_strategies SET strategy_name = ?, description = ?, updated_at = ? WHERE company_id = ?`,
        [dto.strategy.data.strategyName, dto.strategy.data.description, now, companyId]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_engagement_strategies (uuid, company_id, strategy_name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), companyId, dto.strategy.data.strategyName, dto.strategy.data.description, now, now]
      );
    }

    // 4. Decision Matrix
    const [existingDecision]: any = await pool.execute('SELECT id FROM growth_decision_matrix WHERE company_id = ?', [companyId]);
    if (existingDecision && existingDecision.length > 0) {
      await pool.execute(
        `UPDATE growth_decision_matrix SET decision_action = ?, reason = ?, priority = ?, deadline = ?, updated_at = ? WHERE company_id = ?`,
        [dto.decision.data.decisionAction, dto.decision.data.reason, dto.decision.data.priority, dto.decision.data.deadline, now, companyId]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_decision_matrix (uuid, company_id, decision_action, reason, priority, deadline, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), companyId, dto.decision.data.decisionAction, dto.decision.data.reason, dto.decision.data.priority, dto.decision.data.deadline, now, now]
      );
    }

    // 5. Sales Assignments
    const [existingAssignment]: any = await pool.execute('SELECT id FROM growth_sales_assignments WHERE company_id = ?', [companyId]);
    if (existingAssignment && existingAssignment.length > 0) {
      await pool.execute(
        `UPDATE growth_sales_assignments SET recommended_role = ?, reason = ?, updated_at = ? WHERE company_id = ?`,
        [dto.assignment.data.recommendedRole, dto.assignment.data.reason, now, companyId]
      );
    } else {
      await pool.execute(
        `INSERT INTO growth_sales_assignments (uuid, company_id, recommended_role, reason, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), companyId, dto.assignment.data.recommendedRole, dto.assignment.data.reason, now, now]
      );
    }

    // Save history
    await pool.execute(
      `INSERT INTO growth_lead_history (uuid, company_id, event_type, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
      [uuidv4(), companyId, 'Lead Qualified', 'Lead Qualification Engine generated readiness and assignment data.', now, now]
    );
  }
}

import { getPool } from '../../../lib/db';
import { SalesRecommendationDTO } from '../models/SalesRecommendationDTO';

export class SalesRecommendationRepository {
  async saveRecommendation(companyId: number, dto: SalesRecommendationDTO): Promise<void> {
    const pool = getPool();
    if (!pool) return;

    try {
      // Create version snapshot
      const [vRes]: any = await pool.execute(
        `SELECT MAX(version) as current_version FROM growth_recommendation_versions WHERE company_id = ?`,
        [companyId]
      );
      const version = (vRes[0]?.current_version || 0) + 1;

      // Ensure a package ID exists if possible (we don't strictly enforce mapping here unless we pre-lookup)
      // For now, we will just persist the snapshot
      await pool.execute(
        `INSERT INTO growth_recommendation_versions (recommendation_id, company_id, version, snapshot_data) 
         VALUES (?, ?, ?, ?)`,
        [0, companyId, version, JSON.stringify(dto)]
      );

      // Upsert into growth_sales_recommendations
      const [existing]: any = await pool.execute(
        `SELECT id FROM growth_sales_recommendations WHERE company_id = ?`,
        [companyId]
      );

      let recommendationId = 0;
      const model = dto.engagement.data.modelType;
      const conf = dto.overallConfidence;

      if (existing.length > 0) {
        recommendationId = existing[0].id;
        await pool.execute(
          `UPDATE growth_sales_recommendations 
           SET engagement_model = ?, confidence_score = ?, version = ? 
           WHERE id = ?`,
          [model, conf, version, recommendationId]
        );
      } else {
        const [insertRes]: any = await pool.execute(
          `INSERT INTO growth_sales_recommendations (company_id, engagement_model, confidence_score, version) 
           VALUES (?, ?, ?, ?)`,
          [companyId, model, conf, version]
        );
        recommendationId = insertRes.insertId;
      }

      // Update the version record to point to correct recommendation_id
      await pool.execute(
        `UPDATE growth_recommendation_versions SET recommendation_id = ? WHERE company_id = ? AND version = ?`,
        [recommendationId, companyId, version]
      );

      // Audit History
      await pool.execute(
        `INSERT INTO growth_recommendation_history (recommendation_id, action, details) 
         VALUES (?, 'Recommendation Generated', ?)`,
        [recommendationId, `Version ${version} generated for ${dto.solutionPackage.data.packageName}`]
      );

    } catch (e) {
      console.error('Failed to save Sales Recommendation:', e);
    }
  }

  async getLatestRecommendation(companyId: number): Promise<SalesRecommendationDTO | null> {
    const pool = getPool();
    if (!pool) return null;

    try {
      const [rows]: any = await pool.execute(
        `SELECT snapshot_data FROM growth_recommendation_versions 
         WHERE company_id = ? ORDER BY version DESC LIMIT 1`,
        [companyId]
      );
      if (rows.length > 0) {
        return JSON.parse(rows[0].snapshot_data);
      }
      return null;
    } catch (e) {
      console.error('Failed to fetch recommendation:', e);
      return null;
    }
  }
}

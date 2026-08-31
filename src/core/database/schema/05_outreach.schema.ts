import { Pool } from 'mysql2/promise';

export async function initOutreach(pool: Pool) {
  // 64. Outreach Campaigns (Sprint 17)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_outreach_campaigns (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP NULL
      )
    `);

    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_sequences (id INT AUTO_INCREMENT PRIMARY KEY, campaign_id INT, name VARCHAR(100), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_steps (id INT AUTO_INCREMENT PRIMARY KEY, sequence_id INT, step_order INT, action_type VARCHAR(100), payload JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_contacts (id INT AUTO_INCREMENT PRIMARY KEY, campaign_id INT, contact_id INT, status VARCHAR(50), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_templates (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), channel VARCHAR(50), content TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_assignments (id INT AUTO_INCREMENT PRIMARY KEY, campaign_id INT, assigned_to INT, role VARCHAR(100), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_history (id INT AUTO_INCREMENT PRIMARY KEY, contact_id INT, action VARCHAR(255), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_statistics (id INT AUTO_INCREMENT PRIMARY KEY, campaign_id INT, metrics JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_versions (id INT AUTO_INCREMENT PRIMARY KEY, sequence_id INT, version INT, payload JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_outreach_events (id INT AUTO_INCREMENT PRIMARY KEY, event_type VARCHAR(100), payload JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
}

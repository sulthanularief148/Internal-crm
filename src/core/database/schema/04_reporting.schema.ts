import { Pool } from 'mysql2/promise';

export async function initReporting(pool: Pool) {
  // 56. Audit Reports (Sprint 16)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_audit_reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        status VARCHAR(50) NOT NULL,
        title VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP NULL,
        FOREIGN KEY (company_id) REFERENCES growth_companies(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`CREATE TABLE IF NOT EXISTS growth_audit_sections (id INT AUTO_INCREMENT PRIMARY KEY, report_id INT, section_name VARCHAR(100), content JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_audit_templates (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), layout JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_audit_versions (id INT AUTO_INCREMENT PRIMARY KEY, report_id INT, version INT, payload JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_audit_exports (id INT AUTO_INCREMENT PRIMARY KEY, report_id INT, format VARCHAR(50), url VARCHAR(512), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_audit_downloads (id INT AUTO_INCREMENT PRIMARY KEY, report_id INT, user_id INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_audit_delivery_logs (id INT AUTO_INCREMENT PRIMARY KEY, report_id INT, delivery_method VARCHAR(100), status VARCHAR(50), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS growth_audit_branding (id INT AUTO_INCREMENT PRIMARY KEY, company_id INT, logo_url VARCHAR(512), colors JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
}

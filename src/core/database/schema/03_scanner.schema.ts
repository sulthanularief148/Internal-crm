import { Pool } from 'mysql2/promise';



// ==========================================
// SPRINT 8: ENTERPRISE WEBSITE AUDIT REPORT ENGINE
// ==========================================
const growthAuditReportsTable = `
CREATE TABLE IF NOT EXISTS growth_audit_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  website_id INT NOT NULL,
  report_name VARCHAR(255) NOT NULL,
  overall_score INT NOT NULL,
  priority_level VARCHAR(50),
  status VARCHAR(50) DEFAULT 'Draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);`;

const growthAuditSectionsTable = `
CREATE TABLE IF NOT EXISTS growth_audit_sections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  section_type VARCHAR(100) NOT NULL,
  section_title VARCHAR(255) NOT NULL,
  content JSON,
  score INT,
  status VARCHAR(50),
  FOREIGN KEY (report_id) REFERENCES growth_audit_reports(id) ON DELETE CASCADE
);`;

const growthAuditTemplatesTable = `
CREATE TABLE IF NOT EXISTS growth_audit_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  template_name VARCHAR(100) NOT NULL,
  theme VARCHAR(50) NOT NULL,
  html_structure JSON,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

const growthAuditAssetsTable = `
CREATE TABLE IF NOT EXISTS growth_audit_assets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  asset_type VARCHAR(50) NOT NULL,
  asset_url VARCHAR(512) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES growth_audit_reports(id) ON DELETE CASCADE
);`;

const growthAuditVersionsTable = `
CREATE TABLE IF NOT EXISTS growth_audit_versions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  version_number VARCHAR(50) NOT NULL,
  snapshot JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES growth_audit_reports(id) ON DELETE CASCADE
);`;

const growthAuditExportsTable = `
CREATE TABLE IF NOT EXISTS growth_audit_exports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  format VARCHAR(50) NOT NULL,
  export_url VARCHAR(512),
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES growth_audit_reports(id) ON DELETE CASCADE
);`;

const growthAuditDownloadsTable = `
CREATE TABLE IF NOT EXISTS growth_audit_downloads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  export_id INT NOT NULL,
  downloaded_by INT,
  ip_address VARCHAR(50),
  downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (export_id) REFERENCES growth_audit_exports(id) ON DELETE CASCADE
);`;

const growthAuditHistoryTable = `
CREATE TABLE IF NOT EXISTS growth_audit_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  details JSON,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES growth_audit_reports(id) ON DELETE CASCADE
);`;

// ==========================================
// SPRINT 9: ENTERPRISE EXECUTIVE BUSINESS ASSESSMENT ENGINE
// ==========================================
const growthBusinessAssessmentsTable = `
CREATE TABLE IF NOT EXISTS growth_business_assessments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  opportunity_id INT,
  digital_maturity_score INT NOT NULL,
  business_risk_score INT NOT NULL,
  operational_efficiency_score INT NOT NULL,
  status VARCHAR(50) DEFAULT 'Draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);`;

const growthBusinessFindingsTable = `
CREATE TABLE IF NOT EXISTS growth_business_findings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assessment_id INT NOT NULL,
  category VARCHAR(100) NOT NULL,
  finding TEXT NOT NULL,
  impact VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assessment_id) REFERENCES growth_business_assessments(id) ON DELETE CASCADE
);`;

const growthBusinessOpportunitiesTable = `
CREATE TABLE IF NOT EXISTS growth_business_opportunities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assessment_id INT NOT NULL,
  opportunity_title VARCHAR(255) NOT NULL,
  description TEXT,
  estimated_value VARCHAR(100),
  FOREIGN KEY (assessment_id) REFERENCES growth_business_assessments(id) ON DELETE CASCADE
);`;

const growthBusinessPrioritiesTable = `
CREATE TABLE IF NOT EXISTS growth_business_priorities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assessment_id INT NOT NULL,
  priority_type VARCHAR(50) NOT NULL,
  action_item VARCHAR(255) NOT NULL,
  timeframe VARCHAR(50) NOT NULL,
  complexity VARCHAR(50) NOT NULL,
  FOREIGN KEY (assessment_id) REFERENCES growth_business_assessments(id) ON DELETE CASCADE
);`;

const growthBusinessRoiTable = `
CREATE TABLE IF NOT EXISTS growth_business_roi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assessment_id INT NOT NULL,
  potential_revenue_growth VARCHAR(100),
  operational_cost_savings VARCHAR(100),
  time_savings VARCHAR(100),
  risk_reduction VARCHAR(100),
  confidence INT,
  FOREIGN KEY (assessment_id) REFERENCES growth_business_assessments(id) ON DELETE CASCADE
);`;

const growthBusinessVersionsTable = `
CREATE TABLE IF NOT EXISTS growth_business_versions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assessment_id INT NOT NULL,
  version_number VARCHAR(50) NOT NULL,
  snapshot JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assessment_id) REFERENCES growth_business_assessments(id) ON DELETE CASCADE
);`;

const growthBusinessHistoryTable = `
CREATE TABLE IF NOT EXISTS growth_business_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assessment_id INT NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  details JSON,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assessment_id) REFERENCES growth_business_assessments(id) ON DELETE CASCADE
);`;

const growthBusinessTemplatesTable = `
CREATE TABLE IF NOT EXISTS growth_business_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  template_name VARCHAR(100) NOT NULL,
  theme VARCHAR(50) NOT NULL,
  html_structure JSON,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;



export async function initScanner(pool: Pool) {
  // 43. Scan Jobs
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_jobs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        status VARCHAR(50) DEFAULT 'Queued', /* Queued, Running, Completed, Failed, Retrying, Cancelled */
        target_url VARCHAR(512) NOT NULL,
        started_at TIMESTAMP NULL,
        completed_at TIMESTAMP NULL,
        error_message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES growth_companies(id) ON DELETE CASCADE
      )
    `);

    // 44. Scan Rules
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        category VARCHAR(100) NOT NULL,
        rule_name VARCHAR(100) NOT NULL UNIQUE,
        penalty_score INT DEFAULT 0,
        priority VARCHAR(50) DEFAULT 'Medium',
        recommendation_text TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 45. Scan Results
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_results (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        job_id INT NOT NULL,
        overall_health_score INT DEFAULT 0,
        seo_score INT DEFAULT 0,
        accessibility_score INT DEFAULT 0,
        security_score INT DEFAULT 0,
        performance_score INT DEFAULT 0,
        content_score INT DEFAULT 0,
        technical_score INT DEFAULT 0,
        business_score INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_scan_jobs(id) ON DELETE CASCADE
      )
    `);

    // 46. Scan Pages
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_pages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        job_id INT NOT NULL,
        url VARCHAR(512) NOT NULL,
        status_code INT,
        load_time_ms INT,
        page_size_bytes INT,
        title VARCHAR(255),
        is_homepage BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_scan_jobs(id) ON DELETE CASCADE
      )
    `);

    // 47. Scan Assets
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_assets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        page_id INT NOT NULL,
        asset_type VARCHAR(50) NOT NULL, /* Image, Script, Style */
        asset_url VARCHAR(512) NOT NULL,
        is_internal BOOLEAN DEFAULT TRUE,
        status_code INT,
        load_time_ms INT,
        size_bytes INT,
        has_alt_text BOOLEAN NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (page_id) REFERENCES growth_scan_pages(id) ON DELETE CASCADE
      )
    `);

    // 48. Scan Headers
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_headers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        page_id INT NOT NULL,
        header_name VARCHAR(100) NOT NULL,
        header_value TEXT,
        is_security_header BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (page_id) REFERENCES growth_scan_pages(id) ON DELETE CASCADE
      )
    `);

    // 49. Scan Links
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_links (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        page_id INT NOT NULL,
        link_url VARCHAR(512) NOT NULL,
        link_text VARCHAR(255),
        is_internal BOOLEAN DEFAULT TRUE,
        is_dofollow BOOLEAN DEFAULT TRUE,
        is_broken BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (page_id) REFERENCES growth_scan_pages(id) ON DELETE CASCADE
      )
    `);

    // 50. Scan Metadata
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_metadata (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        page_id INT NOT NULL,
        meta_name VARCHAR(100),
        meta_property VARCHAR(100),
        meta_content TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (page_id) REFERENCES growth_scan_pages(id) ON DELETE CASCADE
      )
    `);

    // 51. Scan Errors
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_errors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        job_id INT NOT NULL,
        page_id INT NULL,
        error_category VARCHAR(100) NOT NULL,
        error_message TEXT NOT NULL,
        stack_trace TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_scan_jobs(id) ON DELETE CASCADE,
        FOREIGN KEY (page_id) REFERENCES growth_scan_pages(id) ON DELETE CASCADE
      )
    `);

    // 52. Scan Statistics
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_statistics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        job_id INT NOT NULL,
        total_pages_scanned INT DEFAULT 0,
        total_assets INT DEFAULT 0,
        total_broken_links INT DEFAULT 0,
        average_load_time_ms INT DEFAULT 0,
        metadata_completeness DECIMAL(5,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_scan_jobs(id) ON DELETE CASCADE
      )
    `);

    // 53. Scan Versions
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        job_id INT NOT NULL,
        version_number INT NOT NULL,
        snapshot JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES growth_companies(id) ON DELETE CASCADE,
        FOREIGN KEY (job_id) REFERENCES growth_scan_jobs(id) ON DELETE CASCADE
      )
    `);

    // 54. Scan Findings
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_findings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        job_id INT NOT NULL,
        category VARCHAR(100) NOT NULL,
        severity VARCHAR(50) NOT NULL,
        confidence INT NOT NULL DEFAULT 100,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        recommendation TEXT,
        documentation_url VARCHAR(512),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_scan_jobs(id) ON DELETE CASCADE
      )
    `);

    // 55. Scan Events
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_scan_events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        job_id INT NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        payload JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_scan_jobs(id) ON DELETE CASCADE
      )
    `);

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

    // 74. AI Personalization Engine (Sprint 18)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_ai_prompts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        system_prompt TEXT NOT NULL,
        user_prompt_template TEXT NOT NULL,
        model VARCHAR(100) NOT NULL,
        temperature DECIMAL(3,2) DEFAULT 0.7,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_ai_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_id VARCHAR(100),
        prompt_id INT,
        raw_prompt TEXT,
        raw_response TEXT,
        tokens_used INT,
        cost DECIMAL(10,6),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_ai_cache (
        id INT AUTO_INCREMENT PRIMARY KEY,
        cache_hash VARCHAR(64) NOT NULL UNIQUE,
        response_payload JSON NOT NULL,
        expires_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
}

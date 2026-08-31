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



export async function initCore(pool: Pool) {
  // 1. Industries
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_industries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1
      )
    `);

    // 2. Locations
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_locations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        city VARCHAR(100) NOT NULL,
        state VARCHAR(100),
        country VARCHAR(100) NOT NULL,
        region VARCHAR(100),
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_city (city),
        INDEX idx_country (country)
      )
    `);

    // 3. Search Profiles
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_search_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        profile_name VARCHAR(255) NOT NULL,
        industry VARCHAR(100) NULL,
        country VARCHAR(100) NULL,
        state VARCHAR(100) NULL,
        city VARCHAR(100) NULL,
        radius_km INT NULL,
        employee_range VARCHAR(50) NULL,
        website_required BOOLEAN DEFAULT false,
        email_required BOOLEAN DEFAULT false,
        contact_required BOOLEAN DEFAULT false,
        keywords TEXT,
        connector_type VARCHAR(50) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_industry (industry),
        INDEX idx_country (country)
      )
    `);

    // 4. Search Jobs
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_search_jobs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        profile_id INT NOT NULL,
        run_date VARCHAR(50) NOT NULL,
        records_found INT DEFAULT 0,
        run_status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        error_logs TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_profile (profile_id)
      )
    `);

    // 5. Companies
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_companies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_name VARCHAR(255) NOT NULL,
        domain VARCHAR(255) NULL,
        industry_id INT NULL,
        location_id INT NULL,
        phone VARCHAR(100) NULL,
        address TEXT NULL,
        source_connector VARCHAR(100),
        tech_stack_json TEXT,
        digital_presence_json TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        UNIQUE INDEX idx_domain (domain),
        INDEX idx_company_ind (industry_id),
        INDEX idx_company_loc (location_id)
      )
    `);

    // 6. Contacts
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_contacts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        title VARCHAR(150),
        email VARCHAR(255) NULL,
        phone VARCHAR(100) NULL,
        linkedin_url VARCHAR(255) NULL,
        is_primary BOOLEAN DEFAULT false,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        UNIQUE INDEX idx_email (email),
        INDEX idx_company (company_id)
      )
    `);

    // 7. Leads (State tracking)
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_leads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        lead_stage VARCHAR(50) NOT NULL DEFAULT 'Discovered', 
        lead_score INT DEFAULT 0,
        owner_id INT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_lead_company (company_id),
        INDEX idx_stage (lead_stage)
      )
    `);

    // 8. Search Results
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_search_results (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        job_id INT NOT NULL,
        company_id INT NULL,
        raw_data JSON,
        is_processed BOOLEAN DEFAULT false,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_job (job_id),
        INDEX idx_result_company (company_id)
      )
    `);

    // 9. Data Quality
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_data_quality (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        confidence_score INT DEFAULT 100,
        missing_fields TEXT,
        invalid_email BOOLEAN DEFAULT false,
        invalid_website BOOLEAN DEFAULT false,
        invalid_phone BOOLEAN DEFAULT false,
        duplicate_flag BOOLEAN DEFAULT false,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_dq_company (company_id)
      )
    `);

    // 10. Opportunities
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_opportunities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        opportunity_type VARCHAR(100) NOT NULL,
        opportunity_score INT DEFAULT 0,
        recommended_services TEXT,
        estimated_project_size DECIMAL(15,2) DEFAULT 0,
        priority VARCHAR(50) DEFAULT 'Medium',
        risk_level VARCHAR(50) DEFAULT 'Low',
        confidence_level INT DEFAULT 0,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_opp_company (company_id)
      )
    `);

    // 11. Website Audits
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_audits (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        overall_score INT DEFAULT 0,
        seo_score INT DEFAULT 0,
        performance_score INT DEFAULT 0,
        accessibility_score INT DEFAULT 0,
        security_score INT DEFAULT 0,
        ux_score INT DEFAULT 0,
        tech_score INT DEFAULT 0,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_audit_company (company_id)
      )
    `);

    // 12. Audit Versions
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_audit_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        audit_id INT NOT NULL,
        audit_date VARCHAR(50) NOT NULL,
        payload JSON,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_audit_ver (audit_id)
      )
    `);

    // 13. Activity Logs
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_activity_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        contact_id INT NULL,
        activity_type VARCHAR(50) NOT NULL,
        description TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_act_company (company_id),
        INDEX idx_act_contact (contact_id)
      )
    `);

    // 14. Lead History
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_lead_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        lead_id INT NOT NULL,
        previous_stage VARCHAR(50),
        new_stage VARCHAR(50),
        change_reason TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_history_lead (lead_id)
      )
    `);

    // 15. Campaigns
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_campaigns (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        campaign_name VARCHAR(255) NOT NULL,
        campaign_type VARCHAR(50),
        target_audience TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1
      )
    `);

    // 16. Email Templates
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_email_templates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        template_name VARCHAR(255) NOT NULL,
        subject_line VARCHAR(255) NOT NULL,
        body_html TEXT NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1
      )
    `);

    // 17. Message Templates
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_message_templates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        template_name VARCHAR(255) NOT NULL,
        platform VARCHAR(50) NOT NULL,
        message_text TEXT NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1
      )
    `);

    // 18. Followups
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_followups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        lead_id INT NOT NULL,
        contact_id INT NOT NULL,
        scheduled_date VARCHAR(50) NOT NULL,
        followup_type VARCHAR(50),
        notes TEXT,
        is_completed BOOLEAN DEFAULT false,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_followup_lead (lead_id),
        INDEX idx_followup_contact (contact_id)
      )
    `);

    // 19. Scoring Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_scoring_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        rule_name VARCHAR(255) NOT NULL,
        condition_json TEXT NOT NULL,
        score_modifier INT NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1
      )
    `);

    // 20. Tags
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_tags (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        entity_type VARCHAR(50) NOT NULL,
        entity_id INT NOT NULL,
        tag_name VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_tag_entity (entity_type, entity_id),
        INDEX idx_tag_name (tag_name)
      )
    `);
}

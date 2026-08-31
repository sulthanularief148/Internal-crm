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



export async function initEnrichment(pool: Pool) {
  // 21. Company Profiles (Enriched Intelligence)
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_company_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        business_type VARCHAR(100),
        industry VARCHAR(100),
        sub_industry VARCHAR(100),
        company_size VARCHAR(50),
        estimated_digital_maturity VARCHAR(50),
        business_category VARCHAR(100),
        priority VARCHAR(50),
        confidence INT DEFAULT 0,
        risk_level VARCHAR(50),
        notes TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_prof_company (company_id)
      )
    `);

    // 22. Company Scores
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_company_scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        professional_score INT DEFAULT 0,
        digital_presence_score INT DEFAULT 0,
        total_score INT DEFAULT 0,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_score_company (company_id)
      )
    `);

    // 23. Service Recommendations
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_service_recommendations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        service_name VARCHAR(255) NOT NULL,
        reason TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_rec_company (company_id)
      )
    `);

    // 24. Business Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_business_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        rule_type VARCHAR(100) NOT NULL,
        rule_key VARCHAR(100) NOT NULL,
        rule_value JSON NOT NULL,
        description TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1
      )
    `);

    // 25. Enrichment Logs
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_enrichment_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        action VARCHAR(255) NOT NULL,
        details TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        version INT DEFAULT 1,
        INDEX idx_log_company (company_id)
      )
    `);

    // 26. Website Profiles
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        company_id INT NOT NULL,
        website_url VARCHAR(255) NOT NULL,
        last_scanned_at VARCHAR(50),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_webprof_company (company_id)
      )
    `);

    // 27. Website Assessments
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_assessments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        website_id INT NOT NULL,
        category VARCHAR(100) NOT NULL,
        score INT DEFAULT 0,
        confidence INT DEFAULT 0,
        raw_data JSON,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_webasmt_website (website_id)
      )
    `);

    // 28. Website Scores
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        website_id INT NOT NULL,
        seo_score INT DEFAULT 0,
        performance_score INT DEFAULT 0,
        accessibility_score INT DEFAULT 0,
        security_score INT DEFAULT 0,
        business_score INT DEFAULT 0,
        technical_score INT DEFAULT 0,
        overall_score INT DEFAULT 0,
        priority VARCHAR(50) DEFAULT 'Low',
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_webscore_website (website_id)
      )
    `);

    // 29. Website Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        category VARCHAR(100) NOT NULL,
        rule_key VARCHAR(100) NOT NULL,
        rule_config JSON NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 30. Website Findings
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_findings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        website_id INT NOT NULL,
        category VARCHAR(100) NOT NULL,
        finding_type VARCHAR(50) NOT NULL, 
        message TEXT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_webfind_website (website_id)
      )
    `);

    // 31. Website Recommendations
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_recommendations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        website_id INT NOT NULL,
        category VARCHAR(100) NOT NULL,
        recommendation TEXT NOT NULL,
        priority VARCHAR(50) DEFAULT 'Medium',
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_webrec_website (website_id)
      )
    `);

    // 32. Website Versions
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_website_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        website_id INT NOT NULL,
        version_date VARCHAR(50) NOT NULL,
        snapshot_json JSON,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_webver_website (website_id)
      )
    `);

    // 33. Opportunities
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_opportunities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        opportunity_name VARCHAR(255) NOT NULL,
        stage VARCHAR(50) DEFAULT 'New',
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_opp_company (company_id),
        INDEX idx_opp_tenant (tenant_id)
      )
    `);

    // 34. Opportunity Scores
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_opportunity_scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        opportunity_id INT NOT NULL,
        opportunity_score INT DEFAULT 0,
        priority VARCHAR(50) DEFAULT 'Low',
        confidence INT DEFAULT 0,
        sales_readiness INT DEFAULT 0,
        overall_risk INT DEFAULT 0,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_oppscore_opp (opportunity_id)
      )
    `);

    // 35. Opportunity Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_opportunity_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        category VARCHAR(100) NOT NULL,
        rule_key VARCHAR(100) NOT NULL,
        rule_config JSON NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 36. Service Catalog
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_service_catalog (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        service_name VARCHAR(150) NOT NULL,
        service_category VARCHAR(100),
        base_price DECIMAL(15,2),
        estimated_weeks INT,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 37. Service Mapping Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_service_mapping_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        condition_type VARCHAR(100) NOT NULL,
        condition_value VARCHAR(255) NOT NULL,
        recommended_service_id INT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 38. Budget Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_budget_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        industry VARCHAR(100),
        company_size VARCHAR(50),
        multiplier DECIMAL(5,2) DEFAULT 1.00,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 39. Timeline Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_timeline_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        project_size VARCHAR(50) NOT NULL,
        estimated_weeks INT NOT NULL,
        team_size INT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 40. Next Actions
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_next_actions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        opportunity_id INT NOT NULL,
        action_type VARCHAR(100) NOT NULL,
        reason TEXT,
        priority VARCHAR(50) DEFAULT 'Medium',
        deadline VARCHAR(50),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_nextaction_opp (opportunity_id)
      )
    `);

    // 41. Opportunity Versions
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_opportunity_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        opportunity_id INT NOT NULL,
        version_date VARCHAR(50) NOT NULL,
        snapshot_json JSON,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_oppver_opp (opportunity_id)
      )
    `);

    // 42. Opportunity History
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_opportunity_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        opportunity_id INT NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_opphist_opp (opportunity_id)
      )
    `);

    // 43. Lead Scores
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_lead_scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        total_score INT DEFAULT 0,
        temperature VARCHAR(50) DEFAULT 'Cold',
        urgency VARCHAR(50) DEFAULT 'Low',
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_leadscore_company (company_id)
      )
    `);

    // 44. Qualification Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_qualification_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        rule_key VARCHAR(100) NOT NULL,
        condition_json JSON NOT NULL,
        qualification_level VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 45. Sales Readiness
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_sales_readiness (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        readiness_score INT DEFAULT 0,
        readiness_level VARCHAR(50) DEFAULT 'Not Ready',
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_readiness_company (company_id)
      )
    `);

    // 46. Engagement Strategies
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_engagement_strategies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        strategy_name VARCHAR(150) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_strategy_company (company_id)
      )
    `);

    // 47. Decision Matrix
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_decision_matrix (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        decision_action VARCHAR(100) NOT NULL,
        reason TEXT,
        priority VARCHAR(50) DEFAULT 'Medium',
        deadline VARCHAR(50),
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_decision_company (company_id)
      )
    `);

    // 48. Sales Assignments
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_sales_assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        recommended_role VARCHAR(100) NOT NULL,
        reason TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_assignment_company (company_id)
      )
    `);

    // 49. Followup Rules
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_followup_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        urgency_level VARCHAR(50) NOT NULL,
        followup_days INT NOT NULL,
        action_type VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1
      )
    `);

    // 50. Lead Versions
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_lead_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        version_date VARCHAR(50) NOT NULL,
        snapshot_json JSON,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_leadver_company (company_id)
      )
    `);

    // 51. Lead History
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_lead_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        tenant_id VARCHAR(36),
        company_id INT NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        soft_delete BOOLEAN DEFAULT FALSE,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        version INT DEFAULT 1,
        INDEX idx_leadhist_company (company_id)
      )
    `);

    // Sprint 8
    await pool.execute(growthAuditReportsTable);
    await pool.execute(growthAuditSectionsTable);
    await pool.execute(growthAuditTemplatesTable);
    await pool.execute(growthAuditAssetsTable);
    await pool.execute(growthAuditVersionsTable);
    await pool.execute(growthAuditExportsTable);
    await pool.execute(growthAuditDownloadsTable);
    await pool.execute(growthAuditHistoryTable);

    // Sprint 9
    await pool.execute(growthBusinessAssessmentsTable);
    await pool.execute(growthBusinessFindingsTable);
    await pool.execute(growthBusinessOpportunitiesTable);
    await pool.execute(growthBusinessPrioritiesTable);
    await pool.execute(growthBusinessRoiTable);
    await pool.execute(growthBusinessVersionsTable);
    await pool.execute(growthBusinessHistoryTable);
    await pool.execute(growthBusinessTemplatesTable);

    // Sprint 2 (Revised) - Import Sessions
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_import_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        connector_name VARCHAR(100) NOT NULL,
        total_records INT DEFAULT 0,
        imported INT DEFAULT 0,
        updated INT DEFAULT 0,
        skipped INT DEFAULT 0,
        duplicates INT DEFAULT 0,
        errors INT DEFAULT 0,
        warnings INT DEFAULT 0,
        duration_ms INT DEFAULT 0,
        created_by VARCHAR(100),
        status VARCHAR(50) DEFAULT 'Processing',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL
      )
    `);

    // Sprint 10 - Enterprise Lead Discovery
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_search_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        industry VARCHAR(100),
        location VARCHAR(255),
        radius_km INT,
        keywords TEXT,
        country VARCHAR(100),
        state VARCHAR(100),
        city VARCHAR(100),
        postal_code VARCHAR(50),
        employee_size VARCHAR(100),
        revenue_range VARCHAR(100),
        company_age INT,
        website_required BOOLEAN DEFAULT FALSE,
        email_required BOOLEAN DEFAULT FALSE,
        phone_required BOOLEAN DEFAULT FALSE,
        linkedin_required BOOLEAN DEFAULT FALSE,
        priority VARCHAR(50) DEFAULT 'Normal',
        daily_limit INT DEFAULT 100,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_discovery_jobs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uuid VARCHAR(36) NOT NULL UNIQUE,
        profile_id INT,
        source_id VARCHAR(100) NOT NULL,
        status VARCHAR(50) DEFAULT 'Created',
        total_records_found INT DEFAULT 0,
        records_processed INT DEFAULT 0,
        duplicates_found INT DEFAULT 0,
        errors_encountered INT DEFAULT 0,
        started_at TIMESTAMP NULL,
        completed_at TIMESTAMP NULL,
        created_by VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (profile_id) REFERENCES growth_search_profiles(id) ON DELETE SET NULL
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_discovery_tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_id INT NOT NULL,
        task_type VARCHAR(100) NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending',
        payload JSON,
        error_message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_discovery_jobs(id) ON DELETE CASCADE
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_discovery_metrics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_id INT NOT NULL,
        companies_found INT DEFAULT 0,
        companies_imported INT DEFAULT 0,
        companies_updated INT DEFAULT 0,
        companies_rejected INT DEFAULT 0,
        contacts_imported INT DEFAULT 0,
        contacts_rejected INT DEFAULT 0,
        duplicate_percentage DECIMAL(5,2) DEFAULT 0,
        average_import_time_ms INT DEFAULT 0,
        import_speed_rps DECIMAL(8,2) DEFAULT 0,
        connector_success_percentage DECIMAL(5,2) DEFAULT 0,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES growth_discovery_jobs(id) ON DELETE CASCADE
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS growth_discovery_connectors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        connector_id VARCHAR(100) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        health_status VARCHAR(50) DEFAULT 'Healthy',
        last_success TIMESTAMP NULL,
        last_failure TIMESTAMP NULL,
        average_runtime_ms INT DEFAULT 0,
        error_count INT DEFAULT 0,
        success_percentage DECIMAL(5,2) DEFAULT 100.0,
        settings JSON,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // ==========================================
    // SPRINT 11: ENTERPRISE PROVIDER INTEGRATION
    // ==========================================

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_providers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_name VARCHAR(255) NOT NULL,
        provider_type VARCHAR(100) NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_provider_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_id INT NOT NULL,
        version VARCHAR(50) NOT NULL,
        release_notes TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (provider_id) REFERENCES growth_providers(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_provider_health (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_id INT NOT NULL,
        status VARCHAR(50) NOT NULL, -- Healthy, Warning, Offline, Deprecated, Disabled
        average_response_time_ms INT DEFAULT 0,
        success_rate DECIMAL(5,2) DEFAULT 100.00,
        failure_rate DECIMAL(5,2) DEFAULT 0.00,
        last_success TIMESTAMP NULL,
        last_failure TIMESTAMP NULL,
        checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (provider_id) REFERENCES growth_providers(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_provider_metrics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_id INT NOT NULL,
        requests_made INT DEFAULT 0,
        successful_requests INT DEFAULT 0,
        failed_requests INT DEFAULT 0,
        total_data_size_kb INT DEFAULT 0,
        metric_date DATE NOT NULL,
        FOREIGN KEY (provider_id) REFERENCES growth_providers(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_provider_configuration (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_id INT NOT NULL,
        environment VARCHAR(50) NOT NULL, -- Sandbox, Production
        rate_limit_per_minute INT DEFAULT 60,
        timeout_ms INT DEFAULT 5000,
        retry_count INT DEFAULT 3,
        proxy_url VARCHAR(255),
        headers JSON,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (provider_id) REFERENCES growth_providers(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_provider_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_id INT NOT NULL,
        job_uuid VARCHAR(255) NOT NULL,
        log_level VARCHAR(20) NOT NULL,
        message TEXT NOT NULL,
        metadata JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (provider_id) REFERENCES growth_providers(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS growth_provider_statistics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_id INT NOT NULL,
        total_companies_found INT DEFAULT 0,
        total_contacts_found INT DEFAULT 0,
        total_duplicates_detected INT DEFAULT 0,
        last_calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (provider_id) REFERENCES growth_providers(id) ON DELETE CASCADE
      )
    `);

    // ==========================================
    // SPRINT 15: ENTERPRISE WEBSITE SCANNER
    // ==========================================
}

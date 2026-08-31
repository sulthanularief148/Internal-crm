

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


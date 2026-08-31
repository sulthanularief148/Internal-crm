import { Pool } from 'mysql2/promise';

/**
 * Growth schema — scoped to manual lead management.
 *
 * The automated discovery/enrichment/scanner/outreach pipelines were removed,
 * along with the 8 schema modules that backed them. Only the tables the
 * surviving routes actually query are created here:
 *
 *   growth_companies          /api/growth/companies
 *   growth_contacts           /api/growth/contacts
 *   growth_leads              /api/growth/leads
 *   growth_lead_scores        /api/growth/lead-scores
 *   growth_next_actions       /api/growth/next-actions
 *   growth_sales_assignments  /api/growth/assignments
 */
export async function initGrowthSchema(pool: Pool) {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS growth_companies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      organization_id INT NOT NULL DEFAULT 1,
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
      INDEX idx_company_org (organization_id),
      INDEX idx_company_ind (industry_id),
      INDEX idx_company_loc (location_id)
    )
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS growth_contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      organization_id INT NOT NULL DEFAULT 1,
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
      UNIQUE INDEX idx_contact_email (email),
      INDEX idx_contact_org (organization_id),
      INDEX idx_contact_company (company_id)
    )
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS growth_leads (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      organization_id INT NOT NULL DEFAULT 1,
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
      INDEX idx_lead_org (organization_id),
      INDEX idx_lead_company (company_id),
      INDEX idx_lead_stage (lead_stage)
    )
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS growth_lead_scores (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      organization_id INT NOT NULL DEFAULT 1,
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
      INDEX idx_leadscore_org (organization_id),
      INDEX idx_leadscore_company (company_id)
    )
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS growth_next_actions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      organization_id INT NOT NULL DEFAULT 1,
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
      INDEX idx_nextaction_org (organization_id),
      INDEX idx_nextaction_opp (opportunity_id)
    )
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS growth_sales_assignments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      organization_id INT NOT NULL DEFAULT 1,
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
      INDEX idx_assignment_org (organization_id),
      INDEX idx_assignment_company (company_id)
    )
  `);
}

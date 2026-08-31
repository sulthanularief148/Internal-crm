import mysql from 'mysql2/promise';

export async function initTables(activePool: mysql.Pool) {
  try {

    // Create organizations table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS organizations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        domain VARCHAR(255) NULL,
        logo_url VARCHAR(255) NULL,
        primary_color VARCHAR(50) DEFAULT '#0ea5e9',
        plan VARCHAR(50) DEFAULT 'Trial',
        stripe_customer_id VARCHAR(100) NULL,
        subscription_id VARCHAR(100) NULL,
        current_period_end VARCHAR(50) NULL,
        trial_end VARCHAR(50) NULL,
        status VARCHAR(50) DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Create billing_history table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS billing_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        invoice_id VARCHAR(100) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'USD',
        status VARCHAR(50) NOT NULL,
        billing_reason VARCHAR(100) NULL,
        paid_at VARCHAR(50) NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE
      )
    `);

    // Create tenant_integrations table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS tenant_integrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        provider VARCHAR(100) NOT NULL,
        api_key VARCHAR(500) NOT NULL,
        status VARCHAR(50) DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE,
        UNIQUE KEY unique_tenant_provider (tenant_id, provider)
      )
    `);

    // Create api_keys table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS api_keys (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        name VARCHAR(255) NOT NULL,
        key_hash VARCHAR(255) NOT NULL,
        prefix VARCHAR(20) NOT NULL,
        last_used_at VARCHAR(50) NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE
      )
    `);



    // Create users table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        organization_id INT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'Member',
        status VARCHAR(50) DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
      )
    `);

    // Create blogs table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS blogs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        slug VARCHAR(255) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        summary TEXT NOT NULL,
        banner_url VARCHAR(255) NULL,
        author VARCHAR(100) NOT NULL,
        read_time VARCHAR(20) NOT NULL,
        seo_keywords TEXT NULL,
        meta_description TEXT NULL,
        sections LONGTEXT NOT NULL,
        views INT DEFAULT 0,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Create blog_analytics table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS blog_analytics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        slug VARCHAR(255) NOT NULL,
        ip_address VARCHAR(50) NULL,
        country VARCHAR(100) NULL,
        browser VARCHAR(50) NULL,
        device VARCHAR(50) NULL,
        referer VARCHAR(255) NULL,
        timestamp VARCHAR(50) NOT NULL
      )
    `);

    // Create website_audits table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS website_audits (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        lead_id VARCHAR(50) NULL,
        website_url VARCHAR(255) NOT NULL,
        health_score INT NOT NULL,
        scores TEXT NOT NULL,
        checks TEXT NOT NULL,
        ai_summary TEXT NOT NULL,
        ai_recommendations TEXT NOT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Create company_intelligence table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS company_intelligence (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        website_url VARCHAR(255) UNIQUE NOT NULL,
        company_name VARCHAR(255) NULL,
        industry VARCHAR(100) NULL,
        country VARCHAR(100) NULL,
        priority VARCHAR(20) DEFAULT 'Medium',
        notes TEXT NULL,
        linkedin_page VARCHAR(255) NULL,
        founder VARCHAR(255) NULL,
        ceo VARCHAR(255) NULL,
        company_size VARCHAR(50) NULL,
        proposal_status VARCHAR(50) DEFAULT 'Not Started',
        last_contact VARCHAR(50) NULL,
        next_follow_up VARCHAR(50) NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Create company_research table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS company_research (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        company_name VARCHAR(255) NOT NULL,
        website VARCHAR(255) NOT NULL,
        industry VARCHAR(100) NULL,
        tier VARCHAR(20) NOT NULL DEFAULT 'Tier 2',
        country VARCHAR(100) NULL,
        state VARCHAR(100) NULL,
        city VARCHAR(100) NULL,
        company_size VARCHAR(50) NULL,
        phone VARCHAR(50) NULL,
        email VARCHAR(100) NULL,
        linkedin_company VARCHAR(255) NULL,
        notes TEXT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Researching',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL
      )
    `);

    // Create company_audits table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS company_audits (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        version INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        audit_date VARCHAR(50) NOT NULL,
        score INT NOT NULL,
        branding INT NOT NULL,
        ux INT NOT NULL,
        seo INT NOT NULL,
        performance INT NOT NULL,
        business INT NOT NULL,
        security INT NOT NULL,
        technical INT NOT NULL,
        summary TEXT NOT NULL,
        recommendations TEXT NOT NULL,
        pdf_path VARCHAR(255) NULL,
        screenshot_path_desktop VARCHAR(255) NULL,
        screenshot_path_mobile VARCHAR(255) NULL,
        created_by VARCHAR(100) NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);

    // Create company_contacts table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS company_contacts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        full_name VARCHAR(255) NOT NULL,
        designation VARCHAR(100) NOT NULL,
        email VARCHAR(100) NULL,
        phone VARCHAR(50) NULL,
        linkedin_url VARCHAR(255) NULL,
        notes TEXT NULL,
        pref_comm VARCHAR(50) NOT NULL DEFAULT 'LinkedIn',
        linkedin_stage VARCHAR(50) NOT NULL DEFAULT 'Connection Request',
        status VARCHAR(20) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);

    // Create communication_logs table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS communication_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        contact_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        activity_date VARCHAR(50) NOT NULL,
        activity_type VARCHAR(50) NOT NULL,
        summary TEXT NOT NULL,
        outcome TEXT NULL,
        next_action TEXT NULL,
        created_by VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (contact_id) REFERENCES company_contacts(id) ON DELETE CASCADE
      )
    `);

    // Create followups table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS followups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        contact_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        followup_date VARCHAR(50) NOT NULL,
        priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
        notes TEXT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'Upcoming',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);

    // Create meeting_notes table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS meeting_notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        contact_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        meeting_date VARCHAR(50) NOT NULL,
        meeting_type VARCHAR(50) NOT NULL DEFAULT 'Video Meeting',
        attendees VARCHAR(255) NULL,
        summary TEXT NOT NULL,
        requirements TEXT NULL,
        pain_points TEXT NULL,
        budget_notes TEXT NULL,
        timeline VARCHAR(255) NULL,
        next_steps TEXT NULL,
        outcome VARCHAR(255) NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);
    
    // Create proposals table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS proposals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        proposal_number VARCHAR(100) NOT NULL,
        version INT NOT NULL DEFAULT 1,
        status VARCHAR(50) NOT NULL DEFAULT 'Draft',
        proposal_value DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        content_json TEXT NOT NULL,
        pdf_path VARCHAR(255) NULL,
        notes TEXT NULL,
        created_by VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);
    
    // Create company_documents table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS company_documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        document_type VARCHAR(50) NOT NULL,
        document_number VARCHAR(100) NOT NULL,
        version INT NOT NULL DEFAULT 1,
        status VARCHAR(50) NOT NULL DEFAULT 'Draft',
        document_value DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        content_json TEXT NOT NULL,
        pdf_path VARCHAR(255) NULL,
        notes TEXT NULL,
        created_by VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);
    
    // Create pricing_catalog table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS pricing_catalog (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        service_name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT NULL,
        default_unit VARCHAR(50) NOT NULL DEFAULT 'Fixed',
        default_price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        currency VARCHAR(10) NOT NULL DEFAULT 'USD',
        status VARCHAR(20) NOT NULL DEFAULT 'Active'
      )
    `);

    // Create quotations table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS quotations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        proposal_id INT NULL,
        audit_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        quotation_number VARCHAR(100) NOT NULL,
        version INT NOT NULL DEFAULT 1,
        status VARCHAR(50) NOT NULL DEFAULT 'Draft',
        prepared_by VARCHAR(100) NOT NULL,
        prepared_date VARCHAR(50) NOT NULL,
        expiry_date VARCHAR(50) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'USD',
        subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        tax_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        discount_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        grand_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        notes TEXT NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);

    // Create quotation_items table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS quotation_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        quotation_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        service_name VARCHAR(255) NOT NULL,
        description TEXT NULL,
        quantity DECIMAL(10, 2) NOT NULL DEFAULT 1.00,
        unit VARCHAR(50) NOT NULL DEFAULT 'Fixed',
        unit_price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        discount DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
        tax DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
        total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE
      )
    `);

    // Create quotation_milestones table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS quotation_milestones (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        quotation_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        description VARCHAR(255) NOT NULL,
        percentage DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
        amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        due_date VARCHAR(50) NULL,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE
      )
    `);

    // Create statements_of_work table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS statements_of_work (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        proposal_id INT NULL,
        quotation_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        sow_number VARCHAR(100) NOT NULL,
        version INT NOT NULL DEFAULT 1,
        status VARCHAR(50) NOT NULL DEFAULT 'Draft',
        prepared_by VARCHAR(100) NOT NULL,
        prepared_date VARCHAR(50) NOT NULL,
        effective_date VARCHAR(50) NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);

    // Create sow_sections table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS sow_sections (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        sow_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        section_title VARCHAR(255) NOT NULL,
        content_text TEXT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (sow_id) REFERENCES statements_of_work(id) ON DELETE CASCADE
      )
    `);

    // Create sow_milestones table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS sow_milestones (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        sow_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        phase_name VARCHAR(255) NOT NULL,
        description TEXT NULL,
        duration VARCHAR(100) NULL,
        start_date VARCHAR(50) NULL,
        end_date VARCHAR(50) NULL,
        dependencies TEXT NULL,
        completion_criteria TEXT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (sow_id) REFERENCES statements_of_work(id) ON DELETE CASCADE
      )
    `);

    // Create sow_tasks table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS sow_tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        milestone_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        module_name VARCHAR(255) NULL,
        task_name VARCHAR(255) NOT NULL,
        subtasks_json TEXT NULL,
        estimated_hours DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
        priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
        status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        owner VARCHAR(100) NULL,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (milestone_id) REFERENCES sow_milestones(id) ON DELETE CASCADE
      )
    `);

    // Create sow_versions table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS sow_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        sow_id INT NOT NULL,
        version_number INT NOT NULL,
        snapshot_json LONGTEXT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        created_by VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (sow_id) REFERENCES statements_of_work(id) ON DELETE CASCADE
      )
    `);

    // Create contract_templates table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS contract_templates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        template_name VARCHAR(255) NOT NULL,
        template_type VARCHAR(100) NOT NULL,
        sections_json LONGTEXT NOT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Create contracts table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS contracts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        proposal_id INT NULL,
        quotation_id INT NULL,
        sow_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        contract_number VARCHAR(100) NOT NULL,
        contract_type VARCHAR(100) NOT NULL,
        version INT NOT NULL DEFAULT 1,
        status VARCHAR(50) NOT NULL DEFAULT 'Draft',
        prepared_by VARCHAR(100) NOT NULL,
        prepared_date VARCHAR(50) NOT NULL,
        effective_date VARCHAR(50) NULL,
        expiry_date VARCHAR(50) NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);

    // Create contract_sections table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS contract_sections (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        contract_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        section_title VARCHAR(255) NOT NULL,
        content_text LONGTEXT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
      )
    `);

    // Create contract_versions table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS contract_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        contract_id INT NOT NULL,
        version_number INT NOT NULL,
        snapshot_json LONGTEXT NOT NULL,
        revision_notes TEXT NULL,
        INDEX idx_tenant_id (tenant_id),
        created_by VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
      )
    `);

    // Create project_documents table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS project_documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        project_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        document_type VARCHAR(100) NOT NULL,
        url VARCHAR(255) NOT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Create projects table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS projects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        contract_id INT NOT NULL,
        sow_id INT NULL,
        proposal_id INT NULL,
        company_research_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        project_name VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Planning',
        manager VARCHAR(100) NULL,
        start_date VARCHAR(50) NULL,
        target_end_date VARCHAR(50) NULL,
        priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
        health VARCHAR(50) NOT NULL DEFAULT 'Good',
        completion_percentage DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
      )
    `);

    // Create project_milestones table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS project_milestones (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        project_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        phase_name VARCHAR(255) NOT NULL,
        description TEXT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        progress DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
        completion_date VARCHAR(50) NULL,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      )
    `);

    // Create project_tasks table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS project_tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        milestone_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        task_title VARCHAR(255) NOT NULL,
        description TEXT NULL,
        priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
        assignee VARCHAR(100) NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'To Do',
        estimated_hours DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
        actual_hours DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
        due_date VARCHAR(50) NULL,
        sort_order INT NOT NULL DEFAULT 0,
        FOREIGN KEY (milestone_id) REFERENCES project_milestones(id) ON DELETE CASCADE
      )
    `);

    // Create project_notes table
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS project_notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        project_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        note_type VARCHAR(50) NOT NULL,
        content_text TEXT NOT NULL,
        created_by VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      )
    `);

    // ─── BUSINESS OS (SPRINT 1) COMMERCIAL ENGINE TABLES ─────────
    
    // Create commercial_customers table (The eternal entity)
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS commercial_customers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        company_name VARCHAR(255) NOT NULL,
        industry VARCHAR(100) NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        website_url VARCHAR(255) NULL,
        lifecycle_stage VARCHAR(50) NOT NULL DEFAULT 'Customer',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL
      )
    `);

    // Create opportunities table (The handoff from GrowthOS)
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS opportunities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        company_research_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        name VARCHAR(255) NOT NULL,
        stage VARCHAR(50) NOT NULL DEFAULT 'Discovered',
        value DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        confidence INT NOT NULL DEFAULT 50,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (company_research_id) REFERENCES company_research(id) ON DELETE CASCADE
      )
    `);

    // Create commercial_meetings table (The comprehensive sales asset)
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS commercial_meetings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        customer_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        meeting_date VARCHAR(50) NOT NULL,
        duration_minutes INT NOT NULL DEFAULT 30,
        attendees TEXT NULL,
        notes TEXT NULL,
        pain_points TEXT NULL,
        budget VARCHAR(100) NULL,
        timeline VARCHAR(100) NULL,
        decision_makers TEXT NULL,
        existing_software TEXT NULL,
        competitors TEXT NULL,
        attachments_json TEXT NULL,
        recording_url VARCHAR(255) NULL,
        transcript_text LONGTEXT NULL,
        action_items TEXT NULL,
        created_at VARCHAR(50) NOT NULL,
        FOREIGN KEY (customer_id) REFERENCES commercial_customers(id) ON DELETE CASCADE
      )
    `);

    // Create commercial_timeline table (Single Source of Truth timeline)
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS commercial_timeline (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        customer_id INT NOT NULL,
        INDEX idx_tenant_id (tenant_id),
        event_type VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        actor VARCHAR(100) NOT NULL,
        timestamp VARCHAR(50) NOT NULL,
        FOREIGN KEY (customer_id) REFERENCES commercial_customers(id) ON DELETE CASCADE
      )
    `);

    // Create commercial_rules table (Dynamic Recommendation Engine)
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS commercial_rules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        rule_name VARCHAR(255) NOT NULL,
        condition_json TEXT NOT NULL,
        action_json TEXT NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'Active',
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Create commercial_history table (Audit and Rollback)
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS commercial_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        INDEX idx_tenant_id (tenant_id),
        entity_type VARCHAR(50) NOT NULL,
        entity_id INT NOT NULL,
        changed_by VARCHAR(100) NOT NULL,
        changed_at VARCHAR(50) NOT NULL,
        before_state_json LONGTEXT NULL,
        after_state_json LONGTEXT NULL,
        reason TEXT NULL
      )
    `);

    

  
    // Dynamically load Core Schemas
    const { initCoreSchema } = await import('../core.schema');
    await initCoreSchema(activePool);
    
    // Dynamically load Finance Schema
    const { initFinanceSchema } = await import('../finance.schema');
    await initFinanceSchema(activePool);

    const { initGrowthSchema } = await import('../growth.schema');
    await initGrowthSchema(activePool);

  } catch (err) {
    console.error('❌ Failed to initialize MySQL tables:', err);
  }
}

import mysql from 'mysql2/promise';

export async function initCoreSchema(pool: mysql.Pool) {
  try {
    // Audit Logs
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS core_audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id VARCHAR(100) NOT NULL,
        module_name VARCHAR(100) NOT NULL,
        action_name VARCHAR(100) NOT NULL,
        old_value TEXT NULL,
        new_value TEXT NULL,
        ip_address VARCHAR(50) NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Notifications
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS core_notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        recipient VARCHAR(100) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        channel VARCHAR(50) NOT NULL DEFAULT 'In-App',
        priority VARCHAR(50) NOT NULL DEFAULT 'Normal',
        status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        retry_count INT NOT NULL DEFAULT 0,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Files
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS core_files (
        id INT AUTO_INCREMENT PRIMARY KEY,
        entity_type VARCHAR(100) NOT NULL,
        entity_id INT NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_path TEXT NOT NULL,
        file_type VARCHAR(50) NOT NULL,
        file_size INT NOT NULL,
        version INT NOT NULL DEFAULT 1,
        uploaded_by VARCHAR(100) NOT NULL,
        upload_date VARCHAR(50) NOT NULL
      )
    `);

    // Settings
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS core_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(100) NOT NULL UNIQUE,
        setting_value TEXT NOT NULL,
        setting_type VARCHAR(50) NOT NULL DEFAULT 'String',
        updated_by VARCHAR(100) NOT NULL,
        updated_at VARCHAR(50) NOT NULL
      )
    `);

    // Website inquiry submissions from webfarmtech.com.
    // Previously this table had no CREATE statement anywhere in the codebase —
    // it only existed if someone had created it by hand in the database.
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS leads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lead_id VARCHAR(64) NOT NULL UNIQUE,
        organization_id INT NOT NULL DEFAULT 1,
        name VARCHAR(255) NOT NULL,
        company_name VARCHAR(255) NULL,
        job_title VARCHAR(255) NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(100) NULL,
        country_code VARCHAR(10) NULL,
        country VARCHAR(100) NULL,
        state VARCHAR(100) NULL,
        city VARCHAR(100) NULL,
        service_required VARCHAR(255) NOT NULL,
        industry VARCHAR(150) NULL,
        company_size VARCHAR(50) NULL,
        description TEXT NOT NULL,
        required_features TEXT NULL,
        existing_website VARCHAR(255) NULL,
        preferred_technology VARCHAR(255) NULL,
        preferred_timeline VARCHAR(100) NULL,
        contact_preference VARCHAR(100) NULL,
        budget VARCHAR(100) NOT NULL,
        document_url VARCHAR(500) NULL,
        images_url VARCHAR(500) NULL,
        wireframes_url VARCHAR(500) NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'New',
        priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
        assigned_executive VARCHAR(150) NOT NULL DEFAULT 'Unassigned',
        internal_notes TEXT NULL,
        reminders TEXT NULL,
        activity_history LONGTEXT NULL,
        user_country VARCHAR(100) NULL,
        browser VARCHAR(150) NULL,
        device VARCHAR(150) NULL,
        utm_source VARCHAR(150) NULL,
        utm_medium VARCHAR(150) NULL,
        utm_campaign VARCHAR(150) NULL,
        utm_term VARCHAR(150) NULL,
        utm_content VARCHAR(150) NULL,
        referral_source VARCHAR(255) NULL,
        ip_address VARCHAR(64) NULL,
        created_at VARCHAR(50) NOT NULL,
        INDEX idx_leads_org (organization_id),
        INDEX idx_leads_email (email),
        INDEX idx_leads_status (status),
        INDEX idx_leads_created (created_at)
      )
    `);

    // Newsletter subscribers captured from webfarmtech.com, with double opt-in.
    // Also had no CREATE statement before.
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS subscribers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        subscriber_id VARCHAR(64) NOT NULL UNIQUE,
        organization_id INT NOT NULL DEFAULT 1,
        name VARCHAR(255) NULL,
        email VARCHAR(255) NOT NULL,
        gdpr_consent TINYINT(1) NOT NULL DEFAULT 0,
        double_opt_in TINYINT(1) NOT NULL DEFAULT 0,
        opt_in_token VARCHAR(128) NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        created_at VARCHAR(50) NOT NULL,
        UNIQUE INDEX idx_sub_email (email),
        INDEX idx_sub_org (organization_id),
        INDEX idx_sub_token (opt_in_token),
        INDEX idx_sub_status (status)
      )
    `);

    // We can import others here or define them
    // await initWorkflowSchema(pool);
    // await initActivitySchema(pool);

  } catch (err) {
    console.error('❌ Failed to initialize Core Schema:', err);
  }
}

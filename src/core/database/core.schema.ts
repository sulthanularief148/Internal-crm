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

    // We can import others here or define them
    // await initWorkflowSchema(pool);
    // await initActivitySchema(pool);

  } catch (err) {
    console.error('❌ Failed to initialize Core Schema:', err);
  }
}

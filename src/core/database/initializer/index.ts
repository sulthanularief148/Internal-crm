import mysql from 'mysql2/promise';

// Creates the tables this panel uses if they don't exist yet: blogs,
// blog_drafts, blog_analytics, leads and subscribers. Tables left over from removed modules
// (finance, projects, contracts, ...) are never touched or dropped.
export async function initTables(activePool: mysql.Pool) {
  try {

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

    // Blog drafts: posts sent in by the automated writer (or saved for later).
    // They live apart from the blogs table so the public site never shows them until
    // someone presses Publish in the admin.
    await activePool.execute(`
      CREATE TABLE IF NOT EXISTS blog_drafts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        summary TEXT NOT NULL,
        banner_url VARCHAR(255) NULL,
        author VARCHAR(100) NOT NULL,
        read_time VARCHAR(20) NOT NULL,
        seo_keywords TEXT NULL,
        meta_description TEXT NULL,
        sections LONGTEXT NOT NULL,
        source VARCHAR(50) NOT NULL DEFAULT 'manual',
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

    // Dynamically load Core Schemas
    const { initCoreSchema } = await import('../core.schema');
    await initCoreSchema(activePool);
    

  } catch (err) {
    console.error('❌ Failed to initialize MySQL tables:', err);
  }
}

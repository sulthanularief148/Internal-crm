import { Pool } from 'mysql2/promise';

export async function initAi(pool: Pool) {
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

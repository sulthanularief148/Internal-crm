import { Pool } from 'mysql2/promise';

export async function initDelivery(pool: Pool) {
  // Sprint 19: Email Delivery Engine
  await pool.query(`
    CREATE TABLE IF NOT EXISTS growth_delivery_emails (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      campaign_id INT,
      contact_id INT,
      provider VARCHAR(50),
      status VARCHAR(50),
      subject VARCHAR(255),
      body TEXT,
      sent_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await pool.query(`
    CREATE TABLE IF NOT EXISTS growth_delivery_tracking (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email_id INT,
      event_type VARCHAR(50),
      ip_address VARCHAR(45),
      user_agent TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

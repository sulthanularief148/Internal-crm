import { Pool } from 'mysql2/promise';

export async function initWhatsApp(pool: Pool) {
  // Sprint 20: WhatsApp Business Engine
  await pool.query(`
    CREATE TABLE IF NOT EXISTS growth_whatsapp_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      uuid VARCHAR(36) NOT NULL UNIQUE,
      campaign_id INT,
      contact_id INT,
      provider VARCHAR(50),
      status VARCHAR(50),
      message_body TEXT,
      template_id VARCHAR(100),
      sent_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await pool.query(`
    CREATE TABLE IF NOT EXISTS growth_whatsapp_tracking (
      id INT AUTO_INCREMENT PRIMARY KEY,
      message_id INT,
      event_type VARCHAR(50),
      provider_receipt VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

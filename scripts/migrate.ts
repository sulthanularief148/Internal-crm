import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve __dirname under ESM/TSX
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) {
    console.error('❌ .env file not found in root directory!');
    process.exit(1);
  }
  const content = fs.readFileSync(envPath, 'utf-8');
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const parts = trimmed.split('=');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      let value = parts.slice(1).join('=').trim();
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  });
}

async function migrate() {
  loadEnv();

  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const password = process.env.MYSQL_PASSWORD;
  const database = process.env.MYSQL_DATABASE || 'u652341625_webfarm_tech';

  if (!host || !user || !password) {
    console.error('❌ Database credentials missing in .env!');
    process.exit(1);
  }

  console.log(`📡 Connecting to MySQL database at ${host}...`);

  try {
    const connection = await mysql.createConnection({
      host,
      user,
      password,
      database
    });

    console.log('✅ Connected to database successfully.');

    // 1. Create leads table
    console.log('🔧 Creating table "leads" if it does not exist...');
    const createLeadsQuery = `
      CREATE TABLE IF NOT EXISTS leads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lead_id VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        company_name VARCHAR(255),
        job_title VARCHAR(255),
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        country_code VARCHAR(10),
        country VARCHAR(100),
        state VARCHAR(100),
        city VARCHAR(100),
        
        service_required VARCHAR(255) NOT NULL,
        industry VARCHAR(255),
        company_size VARCHAR(100),
        description TEXT NOT NULL,
        required_features TEXT,
        existing_website VARCHAR(255),
        preferred_technology VARCHAR(255),
        preferred_timeline VARCHAR(100),
        contact_preference VARCHAR(100),
        
        budget VARCHAR(100),
        
        document_url VARCHAR(500),
        images_url VARCHAR(500),
        wireframes_url VARCHAR(500),
        
        status VARCHAR(50) DEFAULT 'New',
        priority VARCHAR(50) DEFAULT 'Medium',
        assigned_executive VARCHAR(255) DEFAULT 'Unassigned',
        internal_notes TEXT,
        reminders TEXT,
        activity_history TEXT,
        
        user_country VARCHAR(100),
        browser VARCHAR(255),
        device VARCHAR(100),
        utm_source VARCHAR(100),
        utm_medium VARCHAR(100),
        utm_campaign VARCHAR(100),
        utm_term VARCHAR(100),
        utm_content VARCHAR(100),
        referral_source VARCHAR(255),
        ip_address VARCHAR(100),
        
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    await connection.execute(createLeadsQuery);
    console.log('✅ Table "leads" created/verified.');

    // 2. Create subscribers table
    console.log('🔧 Creating table "subscribers" if it does not exist...');
    const createSubscribersQuery = `
      CREATE TABLE IF NOT EXISTS subscribers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        subscriber_id VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        gdpr_consent TINYINT DEFAULT 1,
        double_opt_in TINYINT DEFAULT 0,
        opt_in_token VARCHAR(100),
        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    await connection.execute(createSubscribersQuery);
    console.log('✅ Table "subscribers" created/verified.');

    await connection.end();
    console.log('🔌 Database connection closed.');
    process.exit(0);

  } catch (err) {
    console.error('❌ Database migration failure:', err);
    process.exit(1);
  }
}

migrate();

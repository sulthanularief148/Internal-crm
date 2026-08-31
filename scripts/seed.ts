import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Parse .env manually to avoid extra library dependencies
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
      // Remove surrounding quotes if any
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  });
}

async function seed() {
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

    // 1. Create table inquiries if not exists
    console.log('🔧 Creating table "inquiries" if it does not exist...');
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS inquiries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        budget VARCHAR(100),
        description TEXT NOT NULL,
        product VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    await connection.execute(createTableQuery);
    console.log('✅ Table "inquiries" created/verified.');

    // 2. Check if inquiries table already has entries
    const [rows]: any = await connection.execute('SELECT COUNT(*) as count FROM inquiries');
    const count = rows[0].count;
    console.log(`📊 Current table records: ${count}`);

    if (count === 0) {
      console.log('🌱 Seeding initial sample leads into database...');
      const insertQuery = `
        INSERT INTO inquiries (name, email, phone, budget, description, product, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      const sampleLeads = [
        [
          'Ramesh Kumar',
          'ramesh.kumar@retailtech.in',
          '+91 98450 12345',
          '$5,000 - $10,000 (INR ₹4L - ₹8L)',
          'Looking to automate our brick-and-mortar checkout systems and sync live inventory stock levels with our Shopify storefront. We need a central POS dashboard.',
          'FusionERP',
          new Date(Date.now() - 3600000 * 5).toISOString() // 5 hours ago
        ],
        [
          'Sophia Carter',
          'scarter@fleetops.co',
          '+1 (555) 019-2834',
          '$10,000 - $25,000 (INR ₹8L - ₹20L)',
          'Requires custom dispatcher screens with real-time GPS coordinates showing vehicle routing coordinates on maps and direct Stripe payouts.',
          'DropTaxi Dispatch',
          new Date(Date.now() - 3600000 * 24).toISOString() // 24 hours ago
        ]
      ];

      for (const lead of sampleLeads) {
        await connection.execute(insertQuery, lead);
      }
      console.log('✅ Seeding completed successfully!');
    } else {
      console.log('ℹ️ Table already contains records. Skipping seed data insertion.');
    }

    await connection.end();
    console.log('🔌 Database connection closed.');
    process.exit(0);

  } catch (err) {
    console.error('❌ Database seeding failure:', err);
    process.exit(1);
  }
}

seed();

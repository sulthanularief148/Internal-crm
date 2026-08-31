const mysql = require('mysql2/promise');
const crypto = require('crypto');
const fs = require('fs');

// Parse .env manually
const envPath = require('path').join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8').split('\n');
  for (let line of envConfig) {
    if (line && !line.startsWith('#')) {
      const [key, ...rest] = line.split('=');
      let val = rest.join('=').trim();
      // strip quotes
      if (val.startsWith('"') && val.endsWith('"')) {
          val = val.substring(1, val.length - 1);
      } else if (val.startsWith("'") && val.endsWith("'")) {
          val = val.substring(1, val.length - 1);
      }
      if (key && val) {
        process.env[key.trim()] = val;
      }
    }
  }
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function seedAdmin() {
  if (!process.env.MYSQL_HOST) {
    console.log("No MySQL connection configured. Cannot create admin.");
    return;
  }

  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE || 'u652341625_webfarm_tech',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  try {
    // Check if webfarm organization exists
    const [orgs] = await pool.execute('SELECT * FROM organizations WHERE slug = ?', ['webfarm']);
    let orgId;
    if (orgs.length === 0) {
      const [orgResult] = await pool.execute(
        `INSERT INTO organizations (name, slug, domain, plan, status, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
        ['WebFarm HQ', 'webfarm', 'webfarm.tech', 'Enterprise', 'Active', new Date().toISOString()]
      );
      orgId = orgResult.insertId;
      console.log('Created root organization: WebFarm HQ');
    } else {
      orgId = orgs[0].id;
    }

    const email = 'admin@webfarm.tech';
    const password = 'admin';
    const hashed = hashPassword(password);

    // Check if admin user exists
    const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      await pool.execute(
        `INSERT INTO users (organization_id, name, email, password_hash, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orgId, 'System Admin', email, hashed, 'Owner', 'Active', new Date().toISOString()]
      );
      console.log(`✅ Default admin created!`);
      console.log(`Email: ${email}`);
      console.log(`Password: ${password}`);
    } else {
      // Update password
      await pool.execute('UPDATE users SET password_hash = ? WHERE email = ?', [hashed, email]);
      console.log(`✅ Default admin password reset!`);
      console.log(`Email: ${email}`);
      console.log(`Password: ${password}`);
    }

  } catch (err) {
    console.error('Failed to seed admin:', err);
  } finally {
    pool.end();
  }
}

seedAdmin();

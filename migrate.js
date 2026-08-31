const mysql = require('mysql2/promise');

async function migrate() {
  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const password = process.env.MYSQL_PASSWORD;
  const database = process.env.MYSQL_DATABASE || 'u652341625_webfarm_tech';

  if (!host || !user || !password) {
    console.error('Missing DB credentials in .env');
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host, user, password, database
  });

  console.log('Connected to database.');

  // Fetch all tables
  const [tables] = await connection.execute('SHOW TABLES');
  const tableNames = tables.map(t => Object.values(t)[0]);

  let altered = 0;

  for (const tableName of tableNames) {
    // Get columns for the table
    const [columns] = await connection.execute(`SHOW COLUMNS FROM \`${tableName}\``);
    const hasTenantId = columns.some(col => col.Field === 'tenant_id' || col.Field === 'organization_id');
    
    // Some tables naturally don't need tenant_id (like organizations, users)
    const ignoreTables = ['organizations', 'users', 'billing_history'];

    if (!hasTenantId && !ignoreTables.includes(tableName)) {
      console.log(`Adding tenant_id to ${tableName}...`);
      try {
        await connection.execute(`ALTER TABLE \`${tableName}\` ADD COLUMN tenant_id INT NULL`);
        altered++;
      } catch (err) {
        console.error(`Failed to alter ${tableName}:`, err.message);
      }
    }
  }

  console.log(`Migration complete. Added tenant_id to ${altered} tables.`);
  await connection.end();
}

migrate().catch(console.error);

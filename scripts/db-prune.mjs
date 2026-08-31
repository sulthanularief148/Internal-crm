#!/usr/bin/env node
/**
 * Report (and optionally drop) database tables the application no longer uses.
 *
 *   node scripts/db-prune.mjs              # dry run — lists what would be dropped
 *   node scripts/db-prune.mjs --sql        # print the DROP statements only
 *   node scripts/db-prune.mjs --apply      # actually drop them
 *
 * The keep-list in scripts/keep-tables.json is generated from every
 * CREATE TABLE the code issues, so it is the app's real schema surface.
 *
 * ALWAYS take a backup first:
 *   mysqldump -h HOST -u USER -p DB > backup.sql
 */
import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

// Minimal .env loader so this runs without extra dependencies.
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const apply = process.argv.includes('--apply');
const sqlOnly = process.argv.includes('--sql');

const keep = new Set(
  JSON.parse(fs.readFileSync(new URL('./keep-tables.json', import.meta.url), 'utf8'))
);

const { MYSQL_HOST: host, MYSQL_USER: user, MYSQL_PASSWORD: password, MYSQL_DATABASE: database } = process.env;
if (!host || !user || !password || !database) {
  console.error('MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD and MYSQL_DATABASE must be set.');
  process.exit(1);
}

const conn = await mysql.createConnection({ host, user, password, database });

const [rows] = await conn.execute(
  `SELECT table_name AS name, table_rows AS rows_est
     FROM information_schema.tables
    WHERE table_schema = ? AND table_type = 'BASE TABLE'
    ORDER BY table_name`,
  [database]
);

const present = rows.map((r) => ({ name: r.name, rows: Number(r.rows_est ?? 0) }));
const unused = present.filter((t) => !keep.has(t.name));
const missing = [...keep].filter((k) => !present.some((t) => t.name === k));

if (sqlOnly) {
  console.log('SET FOREIGN_KEY_CHECKS = 0;');
  for (const t of unused) console.log(`DROP TABLE IF EXISTS \`${t.name}\`;`);
  console.log('SET FOREIGN_KEY_CHECKS = 1;');
  await conn.end();
  process.exit(0);
}

console.log(`Database:        ${database}`);
console.log(`Tables present:  ${present.length}`);
console.log(`Used by the app: ${keep.size}`);
console.log(`Unused:          ${unused.length}`);

const withData = unused.filter((t) => t.rows > 0);
if (withData.length) {
  console.log(`\n⚠  ${withData.length} unused table(s) still contain rows — review before dropping:`);
  for (const t of withData) console.log(`     ${t.name.padEnd(38)} ~${t.rows} rows`);
}

const empty = unused.filter((t) => t.rows === 0);
if (empty.length) {
  console.log(`\n${empty.length} unused table(s) are empty:`);
  for (const t of empty) console.log(`     ${t.name}`);
}

if (missing.length) {
  console.log(`\nNote: ${missing.length} table(s) the app expects do not exist yet (they are created on first run):`);
  for (const t of missing) console.log(`     ${t}`);
}

if (!apply) {
  console.log('\nDry run. Re-run with --apply to drop them, or --sql to print the statements.');
  await conn.end();
  process.exit(0);
}

console.log('\nDropping...');
await conn.query('SET FOREIGN_KEY_CHECKS = 0');
for (const t of unused) {
  await conn.query(`DROP TABLE IF EXISTS \`${t.name}\``);
  console.log(`  dropped ${t.name}`);
}
await conn.query('SET FOREIGN_KEY_CHECKS = 1');
console.log(`\nDone. Dropped ${unused.length} table(s).`);
await conn.end();

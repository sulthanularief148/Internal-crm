import { afterAll, beforeAll } from 'vitest';
import { closeForTests, exec, query } from '@/server/db';
import type { Actor } from '@/server/actor';
import { Fields } from '@/lib/fields';

/**
 * These tests empty the database they run on, so they only ever accept a
 * local one whose name ends in _test. Start one with, for example:
 *   docker run -p 3399:3306 -e MARIADB_USER=panel -e MARIADB_PASSWORD=local-only \
 *     -e MARIADB_DATABASE=panel_test -e MARIADB_RANDOM_ROOT_PASSWORD=1 mariadb:11
 */
const name = process.env.TEST_DATABASE ?? 'panel_test';
if (!name.endsWith('_test')) throw new Error('TEST_DATABASE must end in _test');
process.env.MYSQL_HOST = '127.0.0.1';
process.env.MYSQL_PORT = process.env.TEST_DATABASE_PORT ?? '3399';
process.env.MYSQL_USER = 'panel';
process.env.MYSQL_PASSWORD = 'local-only';
process.env.MYSQL_DATABASE = name;
process.env.JWT_SECRET = 'only-for-local-tests-0123456789abcdef';
delete process.env.ADMIN_PASSWORD;

export async function empty(): Promise<void> {
  const tables = await query<{ t: string }>('SELECT table_name t FROM information_schema.tables WHERE table_schema = DATABASE()');
  for (const { t } of tables) if (t !== 'wf_meta') await exec(`TRUNCATE TABLE \`${t}\``);
  await exec(`DELETE FROM wf_meta WHERE k <> 'schema'`);
}

export function freshDatabase(): void {
  beforeAll(empty);
  afterAll(closeForTests);
}

export const owner: Actor = { id: 'user_owner', name: 'Asha', role: 'owner', partner_id: 'asha' };
export const partner: Actor = { id: 'user_partner', name: 'Bilal', role: 'partner', partner_id: 'bilal' };
export const claude: Actor = { id: 'key_1', name: 'Claude', role: 'claude', partner_id: null };

export const f = (src: Record<string, unknown>, partial = false) => new Fields(src, { partial });

/** Five made-up partners: 50, 20, 15, 10 and 5 percent. */
export async function addPartners(): Promise<void> {
  const rows: [string, string, number, number][] = [['asha', 'Asha', 5000, 500_000], ['bilal', 'Bilal', 2000, 200_000], ['chitra', 'Chitra', 1500, 150_000], ['dev', 'Dev', 1000, 100_000], ['esha', 'Esha', 500, 50_000]];
  for (const [i, [id, nm, bp, cap]] of rows.entries()) {
    await exec('INSERT INTO wf_partners (id, name, full_name, share_bp, capital_paise, sort, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [id, nm, `${nm} Example`, bp, cap, i + 1, 'x', 'x']);
  }
}

/** The people and the connection behind the three actors above, as they are saved. */
export async function addLogins(): Promise<void> {
  for (const a of [owner, partner]) await exec('INSERT INTO wf_users (id, name, email, role, partner_id, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [a.id, a.name, `${a.id}@example.com`, a.role, a.partner_id, 'x', '2026-01-01T00:00:00.000Z']);
  await exec('INSERT INTO wf_tokens (id, kind, name, hash, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)', [claude.id, 'key', claude.name, 'x', owner.id, '2026-01-01T00:00:00.000Z']);
}

/** The smallest valid pictures, so tests need no files. */
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
export const JPG = Buffer.concat([Buffer.from('ffd8ffe000104a46494600010100000100010000', 'hex'), Buffer.alloc(40, 1), Buffer.from('ffd9', 'hex')]);
export const PDF = Buffer.from('%PDF-1.4\n%%EOF\n');

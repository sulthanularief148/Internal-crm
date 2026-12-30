import 'server-only';
import mysql from 'mysql2/promise';
import { randomBytes } from 'node:crypto';
import { attachDatabasePool } from '@vercel/functions';
import { META_TABLE, SCHEMA_STEPS, SCHEMA_VERSION } from './schema';

export type Param = string | number | null | Buffer;

/** Something inside a transaction. Same shape as the plain helpers below. */
export interface Db {
  query<T>(sql: string, params?: Param[]): Promise<T[]>;
  exec(sql: string, params?: Param[]): Promise<{ changed: number; insertId: number }>;
}

const IDLE_MS = 15_000;

// Kept on globalThis so hot reloads in development reuse one pool.
const store = globalThis as unknown as { wfPool?: mysql.Pool; wfReady?: Promise<void> | null };

function pool(): mysql.Pool {
  if (store.wfPool) return store.wfPool;
  const { MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE } = process.env;
  if (!MYSQL_HOST || !MYSQL_USER || !MYSQL_PASSWORD || !MYSQL_DATABASE) throw new Error('The database is not configured');
  const p = mysql.createPool({
    host: MYSQL_HOST,
    port: MYSQL_PORT ? Number(MYSQL_PORT) : undefined,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 6,
    maxIdle: 6,
    idleTimeout: IDLE_MS,
    enableKeepAlive: true,
    connectTimeout: 10_000,
    // Never let an object turn into SQL if one slips past validation.
    stringifyObjects: true,
  });
  // Closes idle connections before Vercel pauses the function, so the next
  // visit does not start on a connection the database has already dropped.
  attachDatabasePool({ config: { idleTimeout: IDLE_MS }, on: (e: 'release', l: () => void) => void p.on(e, l) });
  store.wfPool = p;
  return p;
}

const DROPPED = new Set(['PROTOCOL_CONNECTION_LOST', 'ECONNRESET', 'EPIPE', 'ETIMEDOUT']);
const dropped = (err: unknown) => DROPPED.has((err as { code?: string })?.code ?? '');

export function isDuplicate(err: unknown): boolean {
  return (err as { code?: string })?.code === 'ER_DUP_ENTRY';
}

async function rawQuery<T>(sql: string, params: Param[]): Promise<T[]> {
  for (let attempt = 0; ; attempt++) {
    try {
      const [rows] = await pool().query(sql, params);
      return rows as T[];
    } catch (err) {
      // Reading twice is harmless, so a dropped connection is simply retried.
      if (attempt < 2 && dropped(err)) continue;
      throw err;
    }
  }
}

function changes(result: unknown) {
  const r = result as mysql.ResultSetHeader;
  return { changed: r.affectedRows ?? 0, insertId: r.insertId ?? 0 };
}

/** A connection that has just answered, so a write never lands on a dead one. */
async function live(): Promise<mysql.PoolConnection> {
  for (let attempt = 0; ; attempt++) {
    const conn = await pool().getConnection();
    try {
      await conn.ping();
      return conn;
    } catch (err) {
      conn.destroy();
      if (attempt >= 2) throw err;
    }
  }
}

async function migrate(): Promise<void> {
  let at = 0;
  try {
    const rows = await rawQuery<{ v: string }>(`SELECT v FROM wf_meta WHERE k = 'schema'`, []);
    at = Number(rows[0]?.v ?? 0);
  } catch (err) {
    if ((err as { code?: string }).code !== 'ER_NO_SUCH_TABLE') throw err;
  }
  // A preview shares the live database. It may fill an empty one, but it never
  // changes tables the live panel is using.
  if (at >= SCHEMA_VERSION || (at > 0 && process.env.VERCEL_ENV === 'preview')) return;
  const conn = await live();
  try {
    await conn.query(META_TABLE);
    for (const step of SCHEMA_STEPS) {
      if (step.version <= at) continue;
      for (const sql of step.statements) {
        await conn.query(sql).catch((err) => {
          // Two servers may start at once, and the second finds the column there already.
          if ((err as { code?: string }).code !== 'ER_DUP_FIELDNAME') throw err;
        });
      }
    }
    await conn.query(
      `INSERT INTO wf_meta (k, v, updated_at) VALUES ('schema', ?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v), updated_at = VALUES(updated_at)`,
      [String(SCHEMA_VERSION), now()],
    );
  } finally {
    conn.release();
  }
}

/** Makes sure the tables exist. Runs once per server instance. */
export function ready(): Promise<void> {
  if (!store.wfReady) {
    store.wfReady = migrate().catch((err) => {
      store.wfReady = null;
      throw err;
    });
  }
  return store.wfReady;
}

export async function query<T>(sql: string, params: Param[] = []): Promise<T[]> {
  await ready();
  return rawQuery<T>(sql, params);
}

export async function one<T>(sql: string, params: Param[] = []): Promise<T | null> {
  return (await query<T>(sql, params))[0] ?? null;
}

export async function exec(sql: string, params: Param[] = []) {
  await ready();
  const conn = await live();
  try {
    const [result] = await conn.query(sql, params);
    return changes(result);
  } finally {
    conn.release();
  }
}

/** Runs several writes together: all of them are kept, or none. */
export async function tx<T>(work: (db: Db) => Promise<T>): Promise<T> {
  await ready();
  const conn = await live();
  try {
    await conn.beginTransaction();
    const result = await work({
      async query<R>(sql: string, params: Param[] = []) {
        const [rows] = await conn.query(sql, params);
        return rows as R[];
      },
      async exec(sql: string, params: Param[] = []) {
        // Files are sent as raw bytes, which prepared statements do without
        // doubling them in size on the way.
        const [r] = params.some(Buffer.isBuffer) ? await conn.execute(sql, params) : await conn.query(sql, params);
        return changes(r);
      },
    });
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

/** Lets the plain helpers be passed anywhere a transaction is accepted. */
export const db: Db = { query, exec };

export function now(): string {
  return new Date().toISOString();
}

/** The website's tables keep a moment in a real date column, which refuses the T and the Z. */
export const stamp = (iso: string) => iso.slice(0, 19).replace('T', ' ');

/** Reads such a column back as UTC text, like every other moment in the panel. */
export const moment = (column: string) => `DATE_FORMAT(${column}, '%Y-%m-%dT%TZ')`;

const ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz';

/** Short random ids that are safe in links and hard to guess: "led_7h2k9..." */
export function newId(prefix: string): string {
  let out = '';
  for (const b of randomBytes(14)) out += ALPHABET[b % 32];
  return `${prefix}_${out}`;
}

/** Builds "a = ?, b = ?" from a list of allowed columns only. */
export function assignments(changes: Record<string, Param | undefined>): { sql: string; params: Param[] } {
  const keys = Object.keys(changes).filter((k) => changes[k] !== undefined);
  for (const k of keys) if (!/^[a-z_]+$/.test(k)) throw new Error(`Bad column name ${k}`);
  return { sql: keys.map((k) => `${k} = ?`).join(', '), params: keys.map((k) => changes[k] as Param) };
}

/** Escapes % and _ so a search for "100%" finds exactly that. */
export function like(text: string): string {
  return `%${text.replace(/[\\%_]/g, '\\$&')}%`;
}

export async function closeForTests(): Promise<void> {
  await store.wfPool?.end();
  store.wfPool = undefined;
  store.wfReady = null;
}

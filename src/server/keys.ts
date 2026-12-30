import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { must, record, type Actor } from './actor';
import { exec, newId, now, one, query, tx } from './db';
import { newSecret, sha256 } from './passwords';

/** A key that lets Claude read and add things without a password. */
export interface Key {
  id: string;
  kind: string;
  name: string;
  hint: string | null;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
}

export function listKeys(): Promise<Key[]> {
  return query<Key>(
    `SELECT id, kind, name, hint, created_at, last_used_at, revoked_at FROM wf_tokens
     WHERE kind IN ('key', 'grant') AND revoked_at IS NULL ORDER BY created_at DESC`,
  );
}

/** Returns the key itself once. Only a fingerprint of it is kept. */
export async function createKey(actor: Actor, input: Fields): Promise<{ id: string; key: string }> {
  must(actor, 'logins');
  const name = input.text('name', { label: 'Name', max: 120 }) ?? 'Claude';
  input.done();
  const id = newId('key');
  const key = newSecret('wfp_');
  await tx(async (db) => {
    await db.exec('INSERT INTO wf_tokens (id, kind, name, hash, hint, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      id, 'key', name, sha256(key), key.slice(-4), actor.id, now(),
    ]);
    await record(db, actor, { kind: 'added', target_type: 'login', target_id: id, summary: `Made a key for ${name}` });
  });
  return { id, key };
}

export async function revokeKey(actor: Actor, id: string): Promise<void> {
  must(actor, 'logins');
  await tx(async (db) => {
    const r = await db.exec('UPDATE wf_tokens SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL', [now(), id]);
    if (!r.changed) throw new PanelError('That key was not found', 404);
    // A connection has short-lived passes of its own. They stop with it.
    await db.exec(`UPDATE wf_tokens SET revoked_at = ? WHERE client_id = ? AND kind IN ('access', 'refresh') AND revoked_at IS NULL`, [now(), id]);
    await record(db, actor, { kind: 'removed', target_type: 'login', target_id: id, summary: 'Turned off a connection for Claude' });
  });
}

const CLAUDE = (id: string): Actor => ({ id, name: 'Claude', role: 'claude', partner_id: null });

/**
 * For "FROM wf_tokens t": passes and upload addresses stand for the key or
 * connection that made them. They work while that is on, and while the owner
 * who made it can sign in.
 */
export const ALIVE = `JOIN wf_tokens c ON c.id = IF(t.kind = 'key', t.id, t.client_id) AND c.kind IN ('key', 'grant') AND c.revoked_at IS NULL
  JOIN wf_users u ON u.id = c.user_id AND u.active = 1 AND u.role = 'owner'`;

/** Who a key or connection belongs to, or null when it is not valid. */
export async function actorForKey(key: string | null | undefined): Promise<Actor | null> {
  if (!key || key.length < 40 || key.length > 200) return null;
  const row = await one<{ id: string; kind: string; client_id: string | null; expires_at: string | null; last_used_at: string | null }>(
    `SELECT t.id, t.kind, t.client_id, t.expires_at, t.last_used_at FROM wf_tokens t ${ALIVE} WHERE t.hash = ? AND t.kind IN ('key', 'access') AND t.revoked_at IS NULL`,
    [sha256(key)],
  );
  if (!row || (row.expires_at && row.expires_at < now())) return null;
  // An access pass stands for a connection, so the connection shows as used.
  const main = row.kind === 'access' ? row.client_id! : row.id;
  if (!row.last_used_at || Date.now() - Date.parse(row.last_used_at) > 60_000) {
    await exec('UPDATE wf_tokens SET last_used_at = ? WHERE id IN (?, ?)', [now(), row.id, main]).catch(() => undefined);
  }
  return CLAUDE(main);
}

import 'server-only';
import { randomBytes } from 'node:crypto';
import { PanelError } from '@/lib/fields';
import { must, record, type Actor } from './actor';
import { exec, like, moment, now, one, query, stamp, tx, type Param } from './db';
import { publicId } from './enquiries';

export interface Subscriber {
  id: number;
  subscriber_id: string;
  name: string | null;
  email: string;
  gdpr_consent: number;
  double_opt_in: number;
  status: string;
  created_at: string;
}

/** The website saves sign-ups by itself: it gives them no number, and calls a confirmed one "Verified". */
const CONFIRMED = `status IN ('Active', 'Verified')`;
const COLUMNS = `id, COALESCE(NULLIF(subscriber_id, ''), CONCAT('WF-SUB-', id)) subscriber_id, NULLIF(name, '') name, email, gdpr_consent, double_opt_in,
  IF(${CONFIRMED}, 'Active', status) status, ${moment('created_at')} created_at`;

export async function listSubscribers(f: { q?: string; status?: string; limit?: number; offset?: number } = {}): Promise<{ rows: Subscriber[]; total: number }> {
  const parts = ['1 = 1'];
  const params: Param[] = [];
  if (f.status === 'Active') parts.push(CONFIRMED);
  else if (f.status) {
    parts.push('status = ?');
    params.push(f.status);
  }
  if (f.q?.trim()) {
    parts.push('(name LIKE ? OR email LIKE ?)');
    params.push(like(f.q.trim()), like(f.q.trim()));
  }
  const limit = Math.min(Math.max(1, f.limit ?? 50), 10_000);
  const where = parts.join(' AND ');
  const [rows, count] = await Promise.all([
    query<Subscriber>(`SELECT ${COLUMNS} FROM subscribers WHERE ${where} ORDER BY subscribers.created_at DESC, id DESC LIMIT ${limit} OFFSET ${Math.max(0, f.offset ?? 0)}`, params),
    query<{ n: number }>(`SELECT COUNT(*) n FROM subscribers WHERE ${where}`, params),
  ]);
  return { rows, total: count[0].n };
}

export async function subscriberCounts(): Promise<{ active: number; pending: number; month: number }> {
  const since = stamp(new Date(Date.now() - 30 * 86_400_000).toISOString());
  const row = await one<{ active: number | null; pending: number | null; month: number | null }>(
    `SELECT SUM(${CONFIRMED}) active, SUM(status = 'Pending') pending, SUM(created_at >= ?) month FROM subscribers`,
    [since],
  );
  return { active: Number(row?.active ?? 0), pending: Number(row?.pending ?? 0), month: Number(row?.month ?? 0) };
}

export async function removeSubscriber(actor: Actor, id: number): Promise<void> {
  must(actor, 'remove');
  await tx(async (db) => {
    const r = await db.exec('DELETE FROM subscribers WHERE id = ?', [id]);
    if (!r.changed) throw new PanelError('That subscriber was not found', 404);
    await record(db, actor, { kind: 'removed', target_type: 'subscriber', target_id: String(id), summary: 'Removed a newsletter subscriber' });
  });
}

export async function insertSubscriber(data: { name: string; email: string; gdpr_consent: boolean }): Promise<{ subscriber_id: string; opt_in_token: string }> {
  const subscriber_id = publicId('WF-SUB');
  const opt_in_token = `WF-TOKEN-${randomBytes(24).toString('hex')}`;
  await exec(
    `INSERT INTO subscribers (subscriber_id, name, email, gdpr_consent, double_opt_in, opt_in_token, status, created_at)
     VALUES (?, ?, ?, ?, 0, ?, 'Pending', ?)`,
    [subscriber_id, data.name.slice(0, 255), data.email.slice(0, 255), data.gdpr_consent ? 1 : 0, opt_in_token, stamp(now())],
  );
  return { subscriber_id, opt_in_token };
}

/** Confirms an address. "again" is a second click on the same link. */
export async function verifySubscriber(token: string): Promise<{ state: 'done' | 'again'; subscriber: Subscriber } | null> {
  if (!token || token.length > 128) return null;
  const s = await one<Subscriber>(`SELECT ${COLUMNS} FROM subscribers WHERE opt_in_token = ?`, [token]);
  if (!s) return null;
  if (s.double_opt_in) return { state: 'again', subscriber: s };
  const r = await exec(`UPDATE subscribers SET double_opt_in = 1, status = 'Active' WHERE id = ? AND double_opt_in = 0`, [s.id]);
  return { state: r.changed ? 'done' : 'again', subscriber: s };
}

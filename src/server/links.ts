import 'server-only';
import { PanelError } from '@/lib/fields';
import { must, type Actor } from './actor';
import { exec, newId, now, one } from './db';
import { ALIVE } from './keys';
import { newSecret, sha256 } from './passwords';

/** What a private upload address may be used for. */
export type LinkUse =
  | { for: 'proof'; entry_id: string; role: string; part_only?: boolean; title?: string }
  | { for: 'import' };

const MINUTES = 20;

/** Makes an address that takes one file, so photos never travel through a chat. */
export async function makeLink(actor: Actor, use: LinkUse): Promise<string> {
  must(actor, 'change');
  const token = newSecret();
  await exec('INSERT INTO wf_tokens (id, kind, name, hash, client_id, meta, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
    newId('link'), 'link', actor.name.slice(0, 120), sha256(token), actor.id.slice(0, 64), JSON.stringify({ use, role: actor.role, partner_id: actor.partner_id }), now(), new Date(Date.now() + MINUTES * 60_000).toISOString(),
  ]);
  return token;
}

/** Reads an address back. Its one use is taken only when the work succeeds. */
export async function openLink(token: string): Promise<{ id: string; actor: Actor; use: LinkUse }> {
  const row = token.length < 40 || token.length > 80 ? null : await one<{ id: string; name: string; client_id: string; meta: string; expires_at: string }>(
    `SELECT t.id, t.name, t.client_id, t.meta, t.expires_at FROM wf_tokens t ${ALIVE} WHERE t.hash = ? AND t.kind = 'link' AND t.revoked_at IS NULL`, [sha256(token)],
  );
  if (!row || row.expires_at < now()) throw new PanelError('This address has been used or is too old. Ask for a new one', 410);
  const m = JSON.parse(row.meta) as { use: LinkUse; role: Actor['role']; partner_id: string | null };
  return { id: row.id, actor: { id: row.client_id, name: row.name, role: m.role, partner_id: m.partner_id }, use: m.use };
}

/** Takes the address. Of two requests at the same moment, only one gets it. */
export async function useLink(id: string): Promise<void> {
  const r = await exec('UPDATE wf_tokens SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL', [now(), id]);
  if (!r.changed) throw new PanelError('This address has just been used', 410);
}

export async function giveBackLink(id: string): Promise<void> {
  await exec('UPDATE wf_tokens SET revoked_at = NULL WHERE id = ?', [id]);
}

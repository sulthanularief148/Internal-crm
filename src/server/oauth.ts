import 'server-only';
import { createHash } from 'node:crypto';
import { PanelError } from '@/lib/fields';
import { must, record, type Actor } from './actor';
import { exec, newId, now, one, tx, type Db } from './db';
import { ALIVE } from './keys';
import { newSecret, sha256 } from './passwords';

/**
 * Lets the owner connect Claude to this panel by signing in, following the
 * rules Claude's connectors use (OAuth 2.1 with PKCE). Only Claude's own apps
 * can connect: the answer is only ever sent to Claude's address, or to Claude
 * Code on the person's own computer.
 */
const CLAUDE_HOSTS = ['claude.ai', 'claude.com'];
const CALLBACKS = ['https://claude.ai/api/mcp/auth_callback', 'https://claude.com/api/mcp/auth_callback'];
/** Given to apps that ask to be registered instead of naming themselves. */
export const REGISTERED = 'claude-registered';

const CODE_MINUTES = 5;
const ACCESS_MINUTES = 60;
const REFRESH_DAYS = 180;
/** An old refresh pass still works for a moment, in case the answer with the new one was lost. */
const GRACE_SECONDS = 60;

const later = (ms: number) => new Date(Date.now() + ms).toISOString();

export function isClaudeClient(id: string | null | undefined): boolean {
  if (id === REGISTERED) return true;
  try {
    const u = new URL(id ?? '');
    return u.protocol === 'https:' && CLAUDE_HOSTS.includes(u.host) && !u.username && !u.password;
  } catch {
    return false;
  }
}

/** Claude's fixed address, or a program on this same computer on any port. */
export function isClaudeCallback(uri: string | null | undefined): boolean {
  if (!uri) return false;
  if (CALLBACKS.includes(uri)) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1|\[::1\]):\d{1,5}\/callback$/.test(uri);
}

export interface Ask {
  client_id: string;
  redirect_uri: string;
  code_challenge: string;
  state: string | null;
  resource: string | null;
}

type Params = Record<string, string | undefined>;

/** Checks what Claude asked for before anything is shown or sent back. */
export function readAsk(p: Params, mcp: string): Ask {
  if (!isClaudeClient(p.client_id) || !isClaudeCallback(p.redirect_uri)) throw new PanelError('This link did not come from Claude. Start again from the connector settings in Claude');
  if (p.response_type !== 'code' || p.code_challenge_method !== 'S256' || !/^[A-Za-z0-9_-]{43}$/.test(p.code_challenge ?? '')) {
    throw new PanelError('Part of the link is missing. Start again from the connector settings in Claude');
  }
  if (p.resource && p.resource.replace(/\/$/, '') !== mcp) throw new PanelError(`This link is for another address. In Claude, use ${mcp}`);
  return { client_id: p.client_id!, redirect_uri: p.redirect_uri!, code_challenge: p.code_challenge!, state: p.state?.slice(0, 2000) ?? null, resource: p.resource ?? null };
}

/** The address that takes the person back to Claude with the outcome. */
export function backToClaude(ask: Ask, issuer: string, outcome: { code: string } | { error: string }): string {
  const u = new URL(ask.redirect_uri);
  for (const [k, v] of Object.entries(outcome)) u.searchParams.set(k, v);
  if (ask.state) u.searchParams.set('state', ask.state);
  u.searchParams.set('iss', issuer);
  return u.toString();
}

export async function allow(actor: Actor, ask: Ask): Promise<string> {
  must(actor, 'logins');
  const code = newSecret();
  await exec('INSERT INTO wf_tokens (id, kind, name, hash, user_id, meta, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
    newId('code'), 'code', 'Claude', sha256(code), actor.id, JSON.stringify({ client_id: ask.client_id, redirect_uri: ask.redirect_uri, challenge: ask.code_challenge, by: actor.name }), now(), later(CODE_MINUTES * 60_000),
  ]);
  return code;
}

/** A refusal in the words the OAuth rules ask for. */
export class OAuthError extends Error {
  constructor(public code: 'invalid_request' | 'invalid_grant' | 'invalid_client' | 'unsupported_grant_type' | 'invalid_target', message: string) {
    super(message);
  }
}

export interface Passes {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
}

async function issue(db: Db, grant: string, client: string): Promise<Passes> {
  const access = newSecret('wfa_');
  const refresh = newSecret('wfr_');
  const meta = JSON.stringify({ client_id: client });
  for (const [kind, token, ends] of [['access', access, later(ACCESS_MINUTES * 60_000)], ['refresh', refresh, later(REFRESH_DAYS * 86_400_000)]] as const) {
    await db.exec('INSERT INTO wf_tokens (id, kind, name, hash, client_id, meta, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      newId('tok'), kind, 'Claude', sha256(token), grant, meta, now(), ends,
    ]);
  }
  return { access_token: access, token_type: 'Bearer', expires_in: ACCESS_MINUTES * 60, refresh_token: refresh };
}

function clientName(client: string, redirect: string): string {
  return redirect.startsWith('http://') || client.includes('claude-code') ? 'Claude Code' : 'Claude';
}

export async function exchangeCode(p: Params): Promise<Passes> {
  if (!p.code || !p.code_verifier) throw new OAuthError('invalid_request', 'code and code_verifier are needed');
  const row = await one<{ id: string; user_id: string; client_id: string | null; meta: string; expires_at: string; revoked_at: string | null }>(
    `SELECT t.id, t.user_id, t.client_id, t.meta, t.expires_at, t.revoked_at FROM wf_tokens t JOIN wf_users u ON u.id = t.user_id AND u.active = 1 AND u.role = 'owner'
     WHERE t.hash = ? AND t.kind = 'code'`, [sha256(p.code)],
  );
  if (!row) throw new OAuthError('invalid_grant', 'This code is not valid');
  if (row.revoked_at) {
    // A code that comes back a second time may have been stolen, so what it opened is closed.
    if (row.client_id) await exec('UPDATE wf_tokens SET revoked_at = ? WHERE (id = ? OR client_id = ?) AND revoked_at IS NULL', [now(), row.client_id, row.client_id]);
    throw new OAuthError('invalid_grant', 'This code was already used');
  }
  const m = JSON.parse(row.meta) as { client_id: string; redirect_uri: string; challenge: string; by: string };
  if (row.expires_at < now()) throw new OAuthError('invalid_grant', 'This code is too old');
  if (p.client_id !== m.client_id) throw new OAuthError('invalid_client', 'This code belongs to another app');
  if (p.redirect_uri !== m.redirect_uri) throw new OAuthError('invalid_grant', 'redirect_uri is not the one the code was made for');
  if (createHash('sha256').update(p.code_verifier).digest('base64url') !== m.challenge) throw new OAuthError('invalid_grant', 'code_verifier does not match');

  return tx(async (db) => {
    const grant = newId('conn');
    const taken = await db.exec('UPDATE wf_tokens SET revoked_at = ?, client_id = ? WHERE id = ? AND revoked_at IS NULL', [now(), grant, row.id]);
    if (!taken.changed) throw new OAuthError('invalid_grant', 'This code was already used');
    const name = clientName(m.client_id, m.redirect_uri);
    await db.exec('INSERT INTO wf_tokens (id, kind, name, hash, user_id, meta, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      grant, 'grant', name, sha256(newSecret()), row.user_id, JSON.stringify({ client_id: m.client_id }), now(),
    ]);
    await record(db, { id: row.user_id, name: m.by, role: 'owner', partner_id: null }, { kind: 'added', target_type: 'login', target_id: grant, summary: `Connected ${name} to the panel` });
    return issue(db, grant, m.client_id);
  });
}

export async function refreshPasses(p: Params): Promise<Passes> {
  if (!p.refresh_token) throw new OAuthError('invalid_request', 'refresh_token is needed');
  const row = await one<{ id: string; grant_id: string; meta: string; expires_at: string }>(
    `SELECT t.id, t.client_id grant_id, t.meta, t.expires_at FROM wf_tokens t ${ALIVE} WHERE t.hash = ? AND t.kind = 'refresh' AND t.revoked_at IS NULL`, [sha256(p.refresh_token)],
  );
  if (!row || row.expires_at < now()) throw new OAuthError('invalid_grant', 'This connection has ended. Connect again');
  const client = (JSON.parse(row.meta) as { client_id: string }).client_id;
  if (p.client_id && p.client_id !== client) throw new OAuthError('invalid_client', 'This connection belongs to another app');
  const old = later(-86_400_000);
  await exec(`DELETE FROM wf_tokens WHERE kind IN ('code', 'link', 'access', 'refresh') AND expires_at < ?`, [old]);
  return tx(async (db) => {
    const soon = later(GRACE_SECONDS * 1000);
    await db.exec('UPDATE wf_tokens SET expires_at = ? WHERE id = ? AND expires_at > ?', [soon, row.id, soon]);
    return issue(db, row.grant_id, client);
  });
}

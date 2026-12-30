import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { must, record, type Actor } from './actor';
import { exec, isDuplicate, newId, now, one, query, tx } from './db';
import { hashPassword, newSecret, sameSecret, sha256, verifyPassword } from './passwords';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'partner';
  partner_id: string | null;
  session_v: number;
  active: number;
  last_seen_at: string | null;
  created_at: string;
}

interface UserRow extends User {
  password_hash: string | null;
  env_mark: string | null;
  invite_hash: string | null;
  invite_expires: string | null;
}

const COLUMNS = `id, name, email, role, partner_id, session_v, active, last_seen_at, created_at, password_hash, env_mark, invite_hash, invite_expires`;
const INVITE_DAYS = 7;

/**
 * Slows down guessing. Counted in the database, so it holds on every server.
 * A try is written down before the count, so that many tries sent at the same
 * moment cannot slip past it. Refused tries are not kept.
 */
export async function limitAttempts(key: string, max: number, minutes: number, message = 'Too many tries. Wait 15 minutes and try again'): Promise<void> {
  const k = key.slice(0, 190);
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  const { insertId } = await exec('INSERT INTO wf_attempts (k, at) VALUES (?, ?)', [k, now()]);
  const row = await one<{ n: number }>('SELECT COUNT(*) n FROM wf_attempts WHERE k = ? AND at > ?', [k, since]);
  if (row!.n > max) {
    await exec('DELETE FROM wf_attempts WHERE id = ?', [insertId]);
    throw new PanelError(message, 429);
  }
  if (Math.random() < 0.02) await exec('DELETE FROM wf_attempts WHERE at < ? LIMIT 5000', [new Date(Date.now() - 86_400_000).toISOString()]);
}

function clean(row: UserRow): User {
  return {
    id: row.id, name: row.name, email: row.email, role: row.role, partner_id: row.partner_id, session_v: row.session_v, active: row.active,
    last_seen_at: row.last_seen_at, created_at: row.created_at,
  };
}

const byEmail = (email: string) => one<UserRow>(`SELECT ${COLUMNS} FROM wf_users WHERE email = ?`, [email]);
const byId = (id: string) => one<UserRow>(`SELECT ${COLUMNS} FROM wf_users WHERE id = ?`, [id]);

/** The owner's first login lives in the hosting settings (ADMIN_EMAIL and ADMIN_PASSWORD_HASH). */
function envLogin(): { email: string; secret: string; mark: string; check(password: string): Promise<boolean> } | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const plain = process.env.ADMIN_PASSWORD;
  const secret = hash || plain;
  if (!email || !secret) return null;
  return {
    email,
    secret,
    mark: sha256(`env:${secret}`),
    check: (password) => (hash ? verifyPassword(password, hash) : Promise.resolve(sameSecret(password, plain!))),
  };
}

const WRONG = 'That email and password do not match';
/** Checked when there is no such login, so that the answer takes as long and gives nothing away. */
const NOBODY = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

export async function signIn(emailRaw: string, password: string, ip: string): Promise<User> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) throw new PanelError('Type your email and password');
  // Ten tries from one place. The wider limit is higher, so that a stranger's
  // guessing does not soon lock out the person who knows the password.
  const here = `login:${email.slice(0, 120)}:${ip}`;
  await limitAttempts(`login:ip:${ip}`, 30, 15);
  await limitAttempts(here, 10, 15);
  await limitAttempts(`login:${email}`, 100, 15);

  const user = await byEmail(email);
  if (user?.password_hash && user.active && (await verifyPassword(password, user.password_hash))) {
    await exec('DELETE FROM wf_attempts WHERE k = ?', [here]);
    return clean(user);
  }

  // The password in the hosting settings works until a new one is chosen in
  // the panel. Changing it there later works again, which is the way back in
  // when a password is forgotten.
  const env = envLogin();
  if (env && email === env.email && (!user?.password_hash || user.env_mark !== env.mark) && (await env.check(password))) {
    if (user) {
      await exec('UPDATE wf_users SET password_hash = NULL, env_mark = ?, active = 1, role = ? WHERE id = ?', [env.mark, 'owner', user.id]);
      return { ...clean(user), role: 'owner', active: 1 };
    }
    const id = newId('user');
    try {
      await exec('INSERT INTO wf_users (id, name, email, role, env_mark, created_at) VALUES (?, ?, ?, ?, ?, ?)', [id, 'Owner', email, 'owner', env.mark, now()]);
    } catch (err) {
      if (!isDuplicate(err)) throw err;
    }
    return clean((await byEmail(email))!);
  }
  if (!env && !user) {
    const any = await one<{ n: number }>('SELECT COUNT(*) n FROM wf_users');
    if (!any!.n) throw new PanelError('Signing in is not set up yet', 500);
  }
  if (!user?.password_hash && email !== env?.email) await verifyPassword(password, NOBODY);
  throw new PanelError(WRONG, 401);
}

/** The person behind a signed-in browser, or null when it was signed out. */
export async function userForSession(id: string, version: number): Promise<User | null> {
  const row = await byId(id);
  if (!row || !row.active || row.session_v !== version) return null;
  if (!row.last_seen_at || Date.now() - Date.parse(row.last_seen_at) > 10 * 60_000) {
    await exec('UPDATE wf_users SET last_seen_at = ? WHERE id = ?', [now(), id]).catch(() => undefined);
  }
  return clean(row);
}

export function actorOf(u: User): Actor {
  return { id: u.id, name: u.name, role: u.role, partner_id: u.partner_id };
}

export interface LoginRow extends User {
  state: 'ready' | 'invited' | 'expired' | 'off';
  invite_expires: string | null;
}

export async function listUsers(): Promise<LoginRow[]> {
  const rows = await query<UserRow>(`SELECT ${COLUMNS} FROM wf_users ORDER BY role, created_at`);
  return rows.map((r) => ({
    ...clean(r),
    invite_expires: r.invite_expires,
    state: !r.active ? 'off' : r.password_hash || r.env_mark ? 'ready' : r.invite_expires && r.invite_expires > now() ? 'invited' : 'expired',
  }));
}

export function partnersWithoutLogin(): Promise<{ id: string; name: string }[]> {
  return query('SELECT id, name FROM wf_partners p WHERE active = 1 AND NOT EXISTS (SELECT 1 FROM wf_users u WHERE u.partner_id = p.id) ORDER BY sort, name');
}

/** Makes a login for a partner and returns the secret part of the invite link. */
export async function inviteUser(actor: Actor, input: Fields): Promise<{ id: string; token: string }> {
  must(actor, 'logins');
  const email = input.email('email', { label: 'Email', required: true })?.toLowerCase();
  const partner = input.text('partner_id', { label: 'Partner', max: 24 });
  const role = input.choice('role', ['owner', 'partner'] as const, { label: 'Kind of login' }) ?? 'partner';
  let name = input.text('name', { label: 'Name', max: 120 });
  if (partner) {
    const p = await one<{ name: string }>('SELECT name FROM wf_partners WHERE id = ?', [partner]);
    if (!p) input.fail('partner_id', 'Choose one of the partners');
    name ??= p?.name;
  }
  if (!name) input.fail('name', 'Name is needed');
  input.done();
  if (await byEmail(email!)) throw new PanelError('There is already a login with that email', 400, { email: 'Already has a login' });
  const id = newId('user');
  const token = newSecret();
  await tx(async (db) => {
    await db.exec(
      'INSERT INTO wf_users (id, name, email, role, partner_id, invite_hash, invite_expires, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name!, email!, role, partner ?? null, sha256(token), new Date(Date.now() + INVITE_DAYS * 86_400_000).toISOString(), now()],
    );
    await record(db, actor, { kind: 'added', target_type: 'login', target_id: id, summary: `Made a login for ${name}` });
  });
  return { id, token };
}

/** A new link for someone who lost theirs or forgot the password. */
export async function renewInvite(actor: Actor, id: string): Promise<{ token: string }> {
  must(actor, 'logins');
  const u = await byId(id);
  if (!u) throw new PanelError('That login was not found', 404);
  const token = newSecret();
  await tx(async (db) => {
    await db.exec('UPDATE wf_users SET invite_hash = ?, invite_expires = ?, active = 1 WHERE id = ?', [
      sha256(token), new Date(Date.now() + INVITE_DAYS * 86_400_000).toISOString(), id,
    ]);
    await record(db, actor, { kind: 'edited', target_type: 'login', target_id: id, summary: `Made a new sign-in link for ${u.name}` });
  });
  return { token };
}

export async function inviteInfo(token: string): Promise<{ name: string; email: string } | null> {
  if (!token || token.length > 200) return null;
  const u = await one<UserRow>(`SELECT ${COLUMNS} FROM wf_users WHERE invite_hash = ?`, [sha256(token)]);
  if (!u || !u.active || !u.invite_expires || u.invite_expires < now()) return null;
  return { name: u.name, email: u.email };
}

export function checkPassword(password: string, email: string): string | null {
  if (password.length < 10) return 'Use at least 10 characters. Three or four random words work well';
  if (password.length > 200) return 'That is too long';
  const low = password.toLowerCase();
  if (/^(.)\1+$/.test(low) || ['password', '1234567890', 'qwertyuiop', 'webfarm'].some((w) => low.replace(/[^a-z0-9]/g, '').startsWith(w) && low.length < 16)) {
    return 'That one is easy to guess. Three or four random words work well';
  }
  if (low === email) return 'Do not use your email as the password';
  return null;
}

export async function acceptInvite(token: string, password: string, ip: string): Promise<User> {
  await limitAttempts(`invite:${ip}`, 20, 15);
  const u = token ? await one<UserRow>(`SELECT ${COLUMNS} FROM wf_users WHERE invite_hash = ?`, [sha256(token)]) : null;
  if (!u || !u.active || !u.invite_expires || u.invite_expires < now()) throw new PanelError('This link has expired. Ask for a new one', 410);
  const bad = checkPassword(password, u.email);
  if (bad) throw new PanelError(bad, 400, { password: bad });
  const hash = await hashPassword(password);
  await tx(async (db) => {
    const r = await db.exec(
      'UPDATE wf_users SET password_hash = ?, env_mark = ?, invite_hash = NULL, invite_expires = NULL, session_v = session_v + 1 WHERE id = ? AND invite_hash = ?',
      [hash, envLogin()?.email === u.email ? envLogin()!.mark : null, u.id, sha256(token)],
    );
    if (!r.changed) throw new PanelError('This link was already used. Sign in with your password', 410);
    await record(db, actorOf(u), { kind: 'joined', target_type: 'login', target_id: u.id, summary: `${u.name} chose a password` });
  });
  return clean((await byId(u.id))!);
}

/** Changes a password and signs out every other device. */
export async function changePassword(user: User, current: string, next: string): Promise<User> {
  await limitAttempts(`password:${user.id}`, 10, 15);
  const row = (await byId(user.id))!;
  const env = envLogin();
  const ok = row.password_hash ? await verifyPassword(current, row.password_hash) : !!env && env.email === row.email && (await env.check(current));
  if (!ok) throw new PanelError('Your current password is not right', 400, { current: 'Not right' });
  const bad = checkPassword(next, row.email);
  if (bad) throw new PanelError(bad, 400, { next: bad });
  const hash = await hashPassword(next);
  await tx(async (db) => {
    await db.exec('UPDATE wf_users SET password_hash = ?, env_mark = ?, session_v = session_v + 1 WHERE id = ?', [
      hash, env?.email === row.email ? env.mark : null, row.id,
    ]);
    await record(db, actorOf(row), { kind: 'edited', target_type: 'login', target_id: row.id, summary: `${row.name} changed their password` });
  });
  return clean((await byId(row.id))!);
}

export async function renameUser(actor: Actor, input: Fields): Promise<void> {
  const name = input.text('name', { label: 'Name', required: true, max: 120 });
  input.done();
  await exec('UPDATE wf_users SET name = ? WHERE id = ?', [name!, actor.id]);
}

/**
 * Says which partner the owner is. The panel then fills in their name on a new
 * bill, and they answer the partners' questions themselves. For everyone else
 * the owner decides this when making the login.
 */
export async function saveWhoIAm(actor: Actor, partnerId: string): Promise<void> {
  must(actor, 'logins');
  const [p, taken] = await Promise.all([
    one<{ name: string }>('SELECT name FROM wf_partners WHERE id = ?', [partnerId]),
    one<{ id: string }>('SELECT id FROM wf_users WHERE partner_id = ? AND id <> ?', [partnerId, actor.id]),
  ]);
  if (!p) throw new PanelError('Choose one of the partners');
  if (taken) throw new PanelError(`${p.name} already has a login`);
  await tx(async (db) => {
    // "Owner" is only what a first login is called until the panel knows who it is.
    await db.exec(`UPDATE wf_users SET partner_id = ?, name = IF(name = 'Owner', ?, name) WHERE id = ?`, [partnerId, p.name, actor.id]);
    await record(db, { ...actor, name: actor.name === 'Owner' ? p.name : actor.name }, { kind: 'edited', target_type: 'login', target_id: actor.id, summary: `Tied the owner's login to the partner ${p.name}` });
  });
}

export async function setUserActive(actor: Actor, id: string, active: boolean): Promise<void> {
  must(actor, 'logins');
  if (actor.id === id) throw new PanelError('You cannot turn off your own login');
  const u = await byId(id);
  if (!u) throw new PanelError('That login was not found', 404);
  await tx(async (db) => {
    await db.exec('UPDATE wf_users SET active = ?, session_v = session_v + 1 WHERE id = ?', [active ? 1 : 0, id]);
    await record(db, actor, { kind: 'edited', target_type: 'login', target_id: id, summary: `Turned ${active ? 'on' : 'off'} the login of ${u.name}` });
  });
}

/** Signs a person out on every device. */
export async function signOutEverywhere(id: string): Promise<void> {
  await exec('UPDATE wf_users SET session_v = session_v + 1 WHERE id = ?', [id]);
}

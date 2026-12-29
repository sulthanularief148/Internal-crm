import { createHash } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { addPartners, claude, f, freshDatabase, owner, partner } from '../db/setup';
import { exec, one } from '@/server/db';
import { createKey, listKeys, revokeKey } from '@/server/keys';
import { allow, backToClaude, readAsk } from '@/server/oauth';

/** The connection for Claude, from the first question to the last refusal. */

const SITE = 'https://panel.example.com';
const MCP = `${SITE}/api/mcp`;
const CLAUDE = 'https://claude.ai/oauth/claude-client';
const BACK = 'https://claude.ai/api/mcp/auth_callback';
const verifier = 'v'.repeat(50);
const challenge = createHash('sha256').update(verifier).digest('base64url');
const link = { client_id: CLAUDE, redirect_uri: BACK, response_type: 'code', code_challenge_method: 'S256', code_challenge: challenge, state: 'abc', resource: MCP };

const mcp = await import('@/app/api/mcp/route');
const { POST: token } = await import('@/app/api/oauth/token/route');
const { POST: register } = await import('@/app/api/oauth/register/route');
const { GET: whereToSignIn } = await import('@/app/.well-known/oauth-protected-resource/[[...path]]/route');
const { GET: howToSignIn } = await import('@/app/.well-known/oauth-authorization-server/route');
const { GET: listOperations } = await import('@/app/api/v1/route');
const { POST: runOne } = await import('@/app/api/v1/[operation]/route');

const headers = (pass?: string, more: Record<string, string> = {}) => ({ host: 'panel.example.com', 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(pass ? { authorization: `Bearer ${pass}` } : {}), ...more });
const say = (pass: string | undefined, method: string, params: unknown = {}, more?: Record<string, string>) =>
  mcp.POST(new Request(MCP, { method: 'POST', headers: headers(pass, more), body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }));
/** Older Claude apps get their answer as a one-message stream, newer ones as plain JSON. */
const read = async (r: Response) => {
  const t = await r.text();
  return JSON.parse(t.startsWith('{') ? t : t.split('\n').find((l) => l.startsWith('data: {'))!.slice(6));
};
const passes = async (p: Record<string, string>) => {
  const r = await token(new Request(`${SITE}/api/oauth/token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(p) }));
  return { status: r.status, body: (await r.json()) as Record<string, string> };
};
const withCode = async (more: Record<string, string> = {}) => passes({ grant_type: 'authorization_code', code: await allow(owner, readAsk(link, MCP)), code_verifier: verifier, client_id: CLAUDE, redirect_uri: BACK, ...more });

freshDatabase();
beforeAll(addPartners);

describe('finding the sign-in', () => {
  it('refuses a stranger and says where to sign in', async () => {
    const r = await say(undefined, 'tools/list');
    expect(r.status).toBe(401);
    const told = r.headers.get('www-authenticate')!;
    expect(told).toBe(`Bearer resource_metadata="${SITE}/.well-known/oauth-protected-resource/api/mcp"`);
    const where = await (await whereToSignIn(new Request(`${SITE}/.well-known/oauth-protected-resource/api/mcp`, { headers: { host: 'panel.example.com' } }))).json();
    expect(where).toMatchObject({ resource: MCP, authorization_servers: [SITE] });
    const how = await (await howToSignIn(new Request(`${SITE}/.well-known/oauth-authorization-server`, { headers: { host: 'panel.example.com' } }))).json();
    expect(how).toMatchObject({ issuer: SITE, authorization_endpoint: `${SITE}/connect`, token_endpoint: `${SITE}/api/oauth/token`, code_challenge_methods_supported: ['S256'], client_id_metadata_document_supported: true });
  });

  it('says so when a pass is wrong, and refuses pages of other websites', async () => {
    const r = await say(`wfa_${'x'.repeat(43)}`, 'tools/list');
    expect(r.status).toBe(401);
    expect(r.headers.get('www-authenticate')).toContain('error="invalid_token"');
    expect((await say(undefined, 'tools/list', {}, { origin: 'https://evil.example' })).status).toBe(403);
  });

  it('registers only apps that answer to Claude', async () => {
    const ask = (redirect_uris: unknown) => register(new Request(`${SITE}/api/oauth/register`, { method: 'POST', body: JSON.stringify({ redirect_uris }) }));
    expect((await ask([BACK])).status).toBe(201);
    expect((await ask(['http://localhost:51234/callback'])).status).toBe(201);
    for (const bad of [undefined, [], ['https://evil.example/api/mcp/auth_callback'], [BACK, 'https://evil.example/'], ['https://claude.ai.evil.example/api/mcp/auth_callback'], ['javascript:alert(1)']]) expect((await ask(bad)).status).toBe(400);
  });
});

describe('the question the owner sees', () => {
  it('only comes from Claude, for this address', () => {
    expect(readAsk(link, MCP)).toMatchObject({ client_id: CLAUDE, redirect_uri: BACK, state: 'abc' });
    const bad = (change: Record<string, string>) => () => readAsk({ ...link, ...change }, MCP);
    for (const client_id of ['https://evil.example/client', 'http://claude.ai/client', 'https://claude.ai@evil.example/', 'https://claude.ai.evil.example/', 'x']) expect(bad({ client_id })).toThrow('did not come from Claude');
    for (const redirect_uri of ['https://evil.example/api/mcp/auth_callback', `${BACK}/../../x`, 'http://claude.ai/api/mcp/auth_callback', 'http://localhost.evil.example:80/callback']) expect(bad({ redirect_uri })).toThrow('did not come from Claude');
    expect(bad({ code_challenge_method: 'plain' })).toThrow('missing');
    expect(bad({ code_challenge: 'short' })).toThrow('missing');
    expect(bad({ resource: 'https://other.example/api/mcp' })).toThrow('another address');
  });

  it('can only be answered by an owner, and goes back to Claude', async () => {
    const ask = readAsk(link, MCP);
    await expect(allow(partner, ask)).rejects.toThrow();
    await expect(allow(claude, ask)).rejects.toThrow();
    expect(backToClaude(ask, SITE, { error: 'access_denied' })).toBe(`${BACK}?error=access_denied&state=abc&iss=${encodeURIComponent(SITE)}`);
  });
});

describe('passes', () => {
  it('needs the secret Claude started with, the same app and the same way back', async () => {
    expect((await withCode({ code_verifier: 'w'.repeat(50) })).body.error).toBe('invalid_grant');
    expect((await withCode({ client_id: 'https://claude.ai/other' })).body.error).toBe('invalid_client');
    expect((await withCode({ redirect_uri: 'https://claude.com/api/mcp/auth_callback' })).body.error).toBe('invalid_grant');
    expect((await passes({ grant_type: 'password', username: 'x' })).body.error).toBe('unsupported_grant_type');
    expect((await passes({ grant_type: 'authorization_code', code: 'nothing', code_verifier: verifier })).status).toBe(400);
  });

  it('does not take an old code', async () => {
    const code = await allow(owner, readAsk(link, MCP));
    await exec(`UPDATE wf_tokens SET expires_at = '2020-01-01T00:00:00.000Z' WHERE kind = 'code' AND revoked_at IS NULL`);
    expect((await passes({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: CLAUDE, redirect_uri: BACK })).body.error_description).toBe('This code is too old');
  });

  it('works, is renewed, and ends when the owner turns it off', async () => {
    const first = await withCode();
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ token_type: 'Bearer', expires_in: 3600 });
    const tools = await read(await say(first.body.access_token, 'tools/list'));
    expect(tools.result.tools.length).toBe(30);
    expect(tools.result.tools.every((t: { description: string; inputSchema: { type: string } }) => t.description && t.inputSchema.type === 'object')).toBe(true);

    const second = await passes({ grant_type: 'refresh_token', refresh_token: first.body.refresh_token, client_id: CLAUDE });
    expect(second.status).toBe(200);
    expect(second.body.access_token).not.toBe(first.body.access_token);
    expect((await passes({ grant_type: 'refresh_token', refresh_token: second.body.refresh_token, client_id: 'https://claude.ai/other' })).status).toBe(401);

    const connection = (await listKeys()).find((k) => k.kind === 'grant')!;
    expect(connection.name).toBe('Claude');
    expect(connection.last_used_at).toBeTruthy();
    await expect(revokeKey(partner, connection.id)).rejects.toThrow();
    await revokeKey(owner, connection.id);
    expect((await say(second.body.access_token, 'tools/list')).status).toBe(401);
    expect((await passes({ grant_type: 'refresh_token', refresh_token: second.body.refresh_token })).body.error).toBe('invalid_grant');
  });

  it('closes the connection when a code is used twice', async () => {
    const code = await allow(owner, readAsk(link, MCP));
    const p = { grant_type: 'authorization_code', code, code_verifier: verifier, client_id: CLAUDE, redirect_uri: BACK };
    const good = await passes(p);
    expect(good.status).toBe(200);
    expect((await passes(p)).body.error_description).toBe('This code was already used');
    expect((await say(good.body.access_token, 'tools/list')).status).toBe(401);
  });

  it('keeps only fingerprints of codes and passes', async () => {
    const { body } = await withCode();
    const rows = await one<{ n: number }>('SELECT COUNT(*) n FROM wf_tokens WHERE hash IN (?, ?)', [body.access_token, body.refresh_token]);
    expect(rows!.n).toBe(0);
  });
});

describe('what Claude can do', async () => {
  let pass = '';
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const r = await read(await say(pass, 'tools/call', { name, arguments: args }));
    const text = r.result.content[0].text as string;
    return { bad: !!r.result.isError, text, out: r.result.isError ? null : JSON.parse(text).result };
  };
  beforeAll(async () => {
    pass = (await withCode()).body.access_token;
  });

  it('adds a company, logs a call and finds what is due', async () => {
    const made = await call('add_company', { company: 'Coral Bay Foods', contact_name: 'Dina', phone: '555 0101' });
    expect(made.out.page).toMatch(/^https:\/\/panel\.example\.com\/pipeline\/lead_/);
    expect((await call('add_company', { company: 'Coral Bay Foods' })).text).toContain('already in the pipeline');
    const logged = await call('log_contact', { company: 'dina', kind: 'call', result: 'talked', note: 'Wants a price', next_step: 'Send the price', next_date: '2020-01-02', next_time: '11:00' });
    expect(logged.out.company).toMatchObject({ company: 'Coral Bay Foods', stage: 'Replied', next_step: 'Send the price', next_time: '11:00' });
    expect((await call('today')).out.late[0].company).toBe('Coral Bay Foods');
    expect((await call('find', { text: 'coral' })).out[0]).toMatchObject({ type: 'company', title: 'Coral Bay Foods' });
  });

  it('writes money down once, even when the same thing is said twice', async () => {
    const seal = { kind: 'cost', what: 'Company seal', amount: 500, from: 'Asha', category: 'Office', on_date: '2026-12-29' };
    const a = await call('add_money', seal);
    expect(a.out.entry).toMatchObject({ amount: 500, paid_by: 'Asha', proof: 'missing' });
    const b = await call('add_money', seal);
    expect(b.out.no).toBe(a.out.entry.no);
    expect(b.out.note).toContain('already saved');
    expect((await call('money_summary')).out).toMatchObject({ spent: 500, partners: expect.arrayContaining([expect.objectContaining({ name: 'Asha', webfarm_owes: 500 })]) });
  });

  it('asks back instead of guessing', async () => {
    await call('add_company', { company: 'Coral Reef Tours' });
    expect((await call('get_company', { company: 'coral' })).text).toContain('More than one company matches');
    expect((await call('get_company', { company: 'nobody at all' })).text).toContain('No company matches');
    expect((await call('add_money', { kind: 'cost', what: 'Pens' })).text).toContain('also needs amount');
    expect((await call('add_money', { kind: 'cost', what: 'Pens', amount: 20, from: 'Zed' })).text).toBe('Who paid: no partner called "Zed". Use Asha, Bilal, Chitra, Dev, Esha or bank');
    expect((await call('add_task', { title: 'Call', colour: 'red' })).text).toContain('no field called colour');
  });

  it('has no way to delete, change shares or make logins', async () => {
    for (const name of ['delete_company', 'cancel_money', 'set_shares', 'create_key', 'invite']) expect((await call(name)).text).toContain('There is no operation called');
    const { removeLead } = await import('@/server/leads');
    const { setShares } = await import('@/server/partners');
    const id = (await one<{ id: string }>('SELECT id FROM wf_leads LIMIT 1'))!.id;
    await expect(removeLead(claude, id)).rejects.toThrow();
    await expect(setShares(claude, { asha: 100 })).rejects.toThrow('owner');
    await expect(createKey(claude, f({ name: 'Another' }))).rejects.toThrow();
  });

  it('hides the inside of a fault', async () => {
    const r = await call('get_enquiry', { id: 'x' });
    expect(r.bad).toBe(true);
    expect(r.text).not.toMatch(/SELECT|sql|stack/i);
  });
});

describe('a key for programs', () => {
  it('lists and runs the same operations, until it is turned off', async () => {
    const { id, key } = await createKey(owner, f({ name: 'Morning check' }));
    const ask = (pass: string | null, op: string, body: unknown = {}) =>
      runOne(new Request(`${SITE}/api/v1/${op}`, { method: 'POST', headers: headers(pass ?? undefined), body: typeof body === 'string' ? body : JSON.stringify(body) }), { params: Promise.resolve({ operation: op }) });
    expect((await ask(null, 'today')).status).toBe(401);
    expect((await listOperations(new Request(`${SITE}/api/v1`))).status).toBe(401);
    const list = await (await listOperations(new Request(`${SITE}/api/v1`, { headers: { 'x-api-key': key } }))).json();
    expect(list.operations.length).toBe(30);
    const r = await ask(key, 'today');
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toBe('private, no-store');
    expect((await ask(key, 'today', '{oops')).status).toBe(400);
    expect((await ask(key, 'nothing_like_it')).status).toBe(404);
    await revokeKey(owner, id);
    expect((await ask(key, 'today')).status).toBe(401);
  });

  it('is not the blog key, and the blog key is not one', async () => {
    process.env.BLOG_API_KEY = 'only-for-local-tests-blog-writer-0123456789';
    const r = await runOne(new Request(`${SITE}/api/v1/today`, { method: 'POST', headers: { 'x-api-key': process.env.BLOG_API_KEY } }), { params: Promise.resolve({ operation: 'today' }) });
    expect(r.status).toBe(401);
  });
});

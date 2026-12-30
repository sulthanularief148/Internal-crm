import { createHash } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { addLogins, addPartners, claude, f, freshDatabase, owner, partner, PDF } from '../db/setup';
import { addDays, mondayOf, todayIn } from '@/lib/dates';
import { exec, one } from '@/server/db';
import { insertEnquiry } from '@/server/enquiries';
import { actorForKey, createKey, listKeys, revokeKey } from '@/server/keys';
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
const { POST: upload } = await import('@/app/api/upload/[token]/route');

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
beforeAll(addLogins);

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
    expect(tools.result.tools.length).toBe(31);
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

  it('rests while the login that made it is turned off', async () => {
    const { body } = await withCode();
    const { key } = await createKey(owner, f({ name: 'Program' }));
    const code = await allow(owner, readAsk(link, MCP));
    const works = async () => [(await say(body.access_token, 'tools/list')).status, !!(await actorForKey(key))];
    expect(await works()).toEqual([200, true]);
    await exec('UPDATE wf_users SET active = 0 WHERE id = ?', [owner.id]);
    expect(await works()).toEqual([401, false]);
    expect((await passes({ grant_type: 'refresh_token', refresh_token: body.refresh_token })).body.error).toBe('invalid_grant');
    expect((await passes({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: CLAUDE, redirect_uri: BACK })).body.error).toBe('invalid_grant');
    await exec('UPDATE wf_users SET active = 1 WHERE id = ?', [owner.id]);
    expect(await works()).toEqual([200, true]);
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
    expect((await call('today')).out.to_contact).toMatchObject({ total: 1, late: 1, first: [{ company: 'Coral Bay Foods', next_date: '2020-01-02' }] });
    expect((await call('find', { text: 'coral' })).out[0]).toMatchObject({ type: 'company', title: 'Coral Bay Foods' });
  });

  it('never adds a company twice, also not under another name', async () => {
    await call('add_company', { company: 'Coral Garden Hotel', phone: '+91 00000 77889', website: 'https://coralgarden.example' });
    const phone = await call('add_company', { company: 'CG Stays', phone: '0000077889' });
    expect(phone.bad).toBe(true);
    expect(phone.text).toMatch(/^Coral Garden Hotel has the same phone number \(lead_\w+\)\. Use update_company, or send another: true if this really is another company$/);
    expect((await call('add_company', { company: 'CG Stays', website: 'www.coralgarden.example/rooms' })).text).toContain('has the same website');
    expect((await call('add_company', { company: 'CG Stays', phone: '0000077889', another: true })).out.saved).toBe(true);
    expect((await call('add_company', { company: 'coral garden hotel', another: true })).text).toContain('already in the pipeline');
    expect((await call('get_company', { company: '+91 00000 77889' })).text).toContain('More than one company matches');
    expect((await call('get_company', { company: 'coralgarden.example' })).out.company).toBe('Coral Garden Hotel');
  });

  it('writes money down once, even when the same thing is said twice', async () => {
    const seal = { kind: 'cost', what: 'Company seal', amount: 500, from: 'Asha', category: 'Office', on_date: '2026-12-29' };
    const a = await call('add_money', seal);
    expect(a.out.entry).toMatchObject({ amount: 500, paid_by: 'Asha', proof: 'missing' });
    const b = await call('add_money', seal);
    expect(b.out.no).toBe(a.out.entry.no);
    expect(b.out.note).toContain('already saved');
    expect((await call('find', { text: '₹500' })).out).toMatchObject([{ type: 'entry', title: 'Company seal' }]);
    expect((await call('money_summary')).out).toMatchObject({ spent: 500, partners: expect.arrayContaining([expect.objectContaining({ name: 'Asha', webfarm_owes: 500, owes_webfarm: 0 })]) });
  });

  it('reads an amount as people write it, and puts up with odd numbers', async () => {
    const made = await call('add_money', { kind: 'cost', what: 'Name board', amount: '1,250.50', from: 'Asha', category: 'Office' });
    expect(made.out.entry.amount).toBe(1250.5);
    expect((await call('add_money', { kind: 'cost', what: 'Name board', amount: '1,250.50', from: 'Asha', category: 'Office' })).out.no).toBe(made.out.entry.no);
    const odd: [string, Record<string, unknown>][] = [
      ['list_companies', { limit: -3, offset: -1 }], ['list_companies', { limit: 'lots' }], ['list_money', { limit: 0.5, offset: 1.5 }], ['list_tasks', { limit: -1 }], ['history', { limit: -1 }], ['weekly_numbers', { weeks: -2 }],
      ['list_enquiries', { limit: 'x', offset: 'y' }],
    ];
    for (const [name, args] of odd) expect([name, (await call(name, args)).bad]).toEqual([name, false]);
  });

  it('asks back instead of guessing', async () => {
    await call('add_company', { company: 'Coral Reef Tours' });
    expect((await call('get_company', { company: 'coral' })).text).toContain('More than one company matches');
    expect((await call('get_company', { company: 'nobody at all' })).text).toContain('No company matches');
    expect((await call('add_money', { kind: 'cost', what: 'Pens' })).text).toContain('also needs amount');
    expect((await call('add_money', { kind: 'cost', what: 'Pens', amount: 20, from: 'Zed' })).text).toBe('Who paid: no partner called "Zed". Use Asha, Bilal, Chitra, Dev, Esha or bank');
    expect((await call('add_task', { title: 'Call', colour: 'red' })).text).toContain('no field called colour');
  });

  it('keeps the pipeline and the tasks up to date', async () => {
    const changed = await call('update_company', { company: 'Coral Reef Tours', new_name: 'Coral Reef Travels', city: 'Kochi', next_step: 'Visit the shop', next_date: '2020-01-03' });
    expect(changed.out.company).toMatchObject({ company: 'Coral Reef Travels', city: 'Kochi', next_step: 'Visit the shop' });
    expect((await call('list_companies', { due: 'late' })).out).toMatchObject({ total: 2 });
    expect((await call('get_company', { company: 'reef' })).out).toMatchObject({ company: 'Coral Reef Travels', history: expect.arrayContaining([expect.objectContaining({ by: expect.stringContaining('Claude') })]) });

    const made = await call('add_task', { title: 'Order the company seal', who: 'Bilal', due: '2020-01-05', for_company: 'reef' });
    expect(made.out.saved).toBe(true);
    expect((await call('list_tasks', { due: 'late' })).out).toMatchObject([{ task: 'Order the company seal', who: 'Bilal', company: 'Coral Reef Travels' }]);
    expect((await call('update_task', { task: 'company seal', status: 'done', result: 'Ordered from the shop' })).out.task).toMatchObject({ status: 'done', result: 'Ordered from the shop' });
    expect((await call('list_tasks')).out).toEqual([]);
  });

  it('follows a project from its price to its fee question', async () => {
    const p = await call('add_project', { name: 'Reef booking site', client: 'Coral Reef Travels', price: 20000, for_company: 'reef' });
    expect(p.out.page).toContain('/projects/');
    const paid = await call('add_money', { kind: 'client', what: 'First payment', amount: 8000, to: 'bank', on_date: '2026-12-28', project: 'reef' });
    expect(paid.out.entry).toMatchObject({ amount: 8000, received_by: 'WebFarm bank' });
    expect((await call('update_project', { project: 'reef', status: 'active', due_on: '2027-02-01' })).out.project).toMatchObject({ status: 'active', received: 8000, still_to_receive: 12000 });
    expect((await call('list_projects')).out).toHaveLength(1);
    expect((await call('update_project', { project: 'reef', work_fee: 50 })).text).toContain('no field called work_fee');

    const q = await call('ask_partners', { title: 'Open the bank account in January?' });
    await call('record_answer', { question_id: q.out.id, partner: 'Bilal', answer: 'yes', how: 'Meeting' });
    expect((await call('list_questions')).out[0]).toMatchObject({ question: 'Open the bank account in January?', answers: [{ partner: 'Bilal', answer: 'yes', how: 'Meeting' }] });
  });

  it('corrects an entry and puts its bill beside it', async () => {
    const { no } = (await call('list_money', { text: 'seal' })).out.entries[0];
    expect((await call('update_money', { no, amount: 550, supplier: 'Seal shop' })).out.entry).toMatchObject({ amount: 550, supplier: 'Seal shop' });
    const link = await call('photo_link', { no, proves: 'bill', title: 'Seal bill' });
    const token = link.out.send_file_to.split('/').pop();
    const sent = await upload(new Request(link.out.send_file_to, { method: 'POST', body: new Uint8Array(PDF) }), { params: Promise.resolve({ token }) });
    expect(await sent.json()).toEqual({ saved: true });
    expect((await call('get_money', { no })).out).toMatchObject({ bill_proof: 'yes', payment_proof: 'no', files: ['Seal bill (bill)'] });
    expect((await call('list_money', { proof: 'needed' })).out.entries.map((e: { no: number }) => e.no)).toContain(no);
  });

  it('counts the week, and takes numbers that were never logged', async () => {
    const thisWeek = mondayOf(todayIn());
    const before = addDays(thisWeek, -21);
    expect((await call('weekly_numbers')).out.at(-1)).toMatchObject({ week: thisWeek, contacts: 1, conversations: 1 });
    await call('save_week', { week: before, touches: 40, note: 'From the old sheet' });
    expect((await call('weekly_numbers')).out).toContainEqual(expect.objectContaining({ week: before, contacts: 40, note: 'From the old sheet' }));
    expect((await call('save_week', { week: addDays(before, 1), touches: 1 })).bad).toBe(true);
  });

  it('answers a website enquiry and moves it to the pipeline', async () => {
    await insertEnquiry({ name: 'Farah', email: 'farah@example.com', company_name: 'Farah Cakes', service_required: 'Website', description: 'I need a shop.', budget: 'Not sure' }, []);
    const { id } = (await call('list_enquiries', { text: 'farah' })).out.enquiries[0];
    await call('update_enquiry', { id, status: 'Contacted', note: 'Called back' });
    expect((await call('get_enquiry', { id })).out).toMatchObject({ status: 'Contacted', notes: [expect.objectContaining({ text: 'Called back' })] });
    expect((await call('enquiry_to_pipeline', { id })).out.page).toContain('/pipeline/lead_');
    // Someone called them back already, so the next step does not ask to answer them.
    expect((await call('get_company', { company: 'Farah Cakes' })).out).toMatchObject({ stage: 'Warm', next_step: 'Follow up on their enquiry', next_date: todayIn() });
    expect((await call('history', { who: 'claude', limit: 5 })).out.length).toBe(5);
  });

  it('starts the day with new enquiries by name, then the best chances, and says who owes whom', async () => {
    await insertEnquiry({ name: 'Gopal', email: 'gopal@example.com', company_name: 'Gopal Tours', service_required: 'Booking app', description: 'Call me.', budget: 'Not specified' }, []);
    for (let i = 1; i <= 26; i++) await call('add_company', { company: `Stranger ${i}`, fit: 5, next_step: 'Call', next_date: todayIn() });
    await call('add_money', { kind: 'client', what: 'Paid to a partner', amount: 300, to: 'Bilal', on_date: '2026-12-28' });
    const t = (await call('today')).out;
    expect(t.new_enquiries).toMatchObject({ total: 1, first: [{ name: 'Gopal', company: 'Gopal Tours', wants: 'Booking app', page: expect.stringMatching(/^https:\/\/panel\.example\.com\/enquiries\/\d+$/) }] });
    // The late one that answered us comes before 26 strangers, and so does the enquiry that was moved to the pipeline.
    expect(t.to_contact).toMatchObject({ total: 29, late: 2 });
    expect(t.to_contact.first.map((c: { company: string }) => c.company).slice(0, 3)).toEqual(['Farah Cakes', 'Coral Bay Foods', 'Stranger 1']);
    expect(t.to_contact.first).toHaveLength(25);
    expect(t.money.owes_webfarm).toEqual({ Bilal: 300 });
    expect(Object.values(t.money.webfarm_owes as Record<string, number>).every((n) => n > 0)).toBe(true);
    expect(t.money.webfarm_owes.Bilal).toBeUndefined();
  });

  it('says which company a change was about', async () => {
    await call('log_contact', { company: 'Stranger 1', kind: 'call', result: 'no_answer' });
    expect((await call('history', { limit: 2 })).out).toMatchObject([{ what: 'Moved from New to Contacted', about: 'Stranger 1' }, { what: 'Call: no answer', about: 'Stranger 1' }]);
    expect((await call('history', { text: 'Paid to a partner', limit: 1 })).out[0]).not.toHaveProperty('about');
  });

  it('finds the company with exactly that name, however many others contain it', async () => {
    for (const company of ['Lotus', ...Array.from({ length: 12 }, (_, i) => `Lotus Foods ${i + 1}`)]) await call('add_company', { company });
    // The one that is meant comes last in the table.
    await exec(`UPDATE wf_leads SET id = CONCAT('zz_', id) WHERE company = 'Lotus'`);
    expect((await call('get_company', { company: 'lotus' })).out).toMatchObject({ company: 'Lotus' });
    expect((await call('get_company', { company: 'lotus foods' })).text).toContain('More than one company matches');
  });

  it('gives an address for the old records only while the import is open', async () => {
    const tools = async () => ((await read(await say(pass, 'tools/list'))).result.tools as { name: string }[]).map((t) => t.name);
    expect(await tools()).toContain('import_link');
    expect((await call('import_link')).out.send_file_to).toMatch(/\/api\/upload\/[\w-]{20,}$/);
    expect((await call('close_import')).out).toMatchObject({ saved: true, now_in_the_panel: { partners: 5 } });
    expect((await call('import_link')).text).toContain('The import is closed');
    expect((await tools()).filter((n) => n.includes('import'))).toEqual([]);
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
    expect(list.operations.length).toBe(29);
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

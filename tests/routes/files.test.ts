import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import sharp from 'sharp';
import { addLogins, addPartners, claude, f, freshDatabase, JPG, owner, partner, PDF } from '../db/setup';
import { exec, one, query } from '@/server/db';

/** Receipts coming in and going out: who may see them, and what a private address allows. */

const jar = new Map<string, string>();
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: (k: string) => (jar.has(k) ? { name: k, value: jar.get(k)! } : undefined), set: (k: string, v: string) => void jar.set(k, v), delete: (k: string) => void jar.delete(k) }),
  headers: async () => new Headers(),
}));

const SITE = 'https://panel.example.com';
const { createEntry, getEntry, cancelEntry } = await import('@/server/money');
const { makeLink } = await import('@/server/links');
const { removeFile, dropFile } = await import('@/server/files');
const { closeImport, openImport } = await import('@/server/importer');
const { startSession, withUser } = await import('@/server/session');
const { createKey, revokeKey } = await import('@/server/keys');
const { setUserActive, signOutEverywhere, userForSession } = await import('@/server/users');
const { createLead } = await import('@/server/leads');
const upload = await import('@/app/api/upload/[token]/route');
const { GET: getFile } = await import('@/app/files/[id]/route');
const { GET: download } = await import('@/app/export/[what]/route');

const sendTo = async (token: string, body: Buffer | string, headers: Record<string, string> = {}) => {
  const r = await upload.POST(new Request(`${SITE}/api/upload/${token}`, { method: 'POST', body: typeof body === 'string' ? body : new Uint8Array(body), headers }), { params: Promise.resolve({ token }) });
  return { status: r.status, body: (await r.json()) as Record<string, unknown> };
};
const open = (id: string, q = '', headers: Record<string, string> = {}) => getFile(new Request(`${SITE}/files/${id}${q}`, { headers }), { params: Promise.resolve({ id }) });
const get = (what: string) => download(new Request(`${SITE}/export/${what}`), { params: Promise.resolve({ what }) });
const bill = (what = 'Company seal') => createEntry(owner, f({ kind: 'cost', what, amount: '500', from: 'asha', category: 'Office' }));
const signInAs = async (id: string) => {
  const { session_v } = (await one<{ session_v: number }>('SELECT session_v FROM wf_users WHERE id = ?', [id]))!;
  await startSession((await userForSession(id, session_v))!);
};

freshDatabase();
beforeAll(addPartners);
beforeAll(addLogins);
beforeEach(() => jar.clear());

describe('a page', () => {
  it('loads nothing for a stranger, or for a cookie someone made up', async () => {
    const load = vi.fn(async () => 'figures');
    await expect(withUser(load)).rejects.toThrow('NEXT_REDIRECT');
    jar.set('wf_session', 'made-up');
    await expect(withUser(load)).rejects.toThrow('NEXT_REDIRECT');
    expect(load).not.toHaveBeenCalled();
    await signInAs('user_partner');
    expect((await withUser(load))[1]).toBe('figures');
  });
});

describe('a private address for one photo', () => {
  it('takes a large phone photo once, makes it smaller and ticks the bill', async () => {
    const e = await bill();
    const token = await makeLink(claude, { for: 'proof', entry_id: e.id, role: 'bill', title: 'Seal bill' });
    const photo = await sharp({ create: { width: 3000, height: 4000, channels: 3, background: '#d8d2ea' } }).jpeg({ quality: 95 }).toBuffer();
    expect(await sendTo(token, photo)).toEqual({ status: 200, body: { saved: true } });
    const saved = (await getEntry(e.id))!;
    expect(saved.bill_proof).toBe('yes');
    expect(saved.files[0]).toMatchObject({ title: 'Seal bill', role: 'bill', mime: 'image/jpeg', width: 1650, height: 2200, variants: 'full,thumb', created_by: 'Claude' });
    expect((await sendTo(token, photo)).status).toBe(410);
    expect((await getEntry(e.id))!.files.length).toBe(1);
  });

  it('stays open when the wrong thing was sent, and takes a PDF', async () => {
    const e = await bill();
    const token = await makeLink(claude, { for: 'proof', entry_id: e.id, role: 'payment', part_only: true });
    expect((await sendTo(token, '')).status).toBe(400);
    expect((await sendTo(token, '<html><script>alert(1)</script></html>')).status).toBe(415);
    expect((await sendTo(token, Buffer.alloc(10), { 'content-length': String(6 * 1024 * 1024) })).status).toBe(413);
    expect((await sendTo(token, PDF)).status).toBe(200);
    expect((await getEntry(e.id))!.pay_proof).toBe('part');
  });

  it('is refused when it is made up, old, or the entry is gone', async () => {
    expect((await sendTo('x'.repeat(43), JPG)).status).toBe(410);
    const e = await bill();
    const old = await makeLink(claude, { for: 'proof', entry_id: e.id, role: 'bill' });
    await exec(`UPDATE wf_tokens SET expires_at = '2020-01-01T00:00:00.000Z' WHERE kind = 'link'`);
    expect((await sendTo(old, JPG)).status).toBe(410);
    const late = await makeLink(claude, { for: 'proof', entry_id: e.id, role: 'bill' });
    await cancelEntry(owner, e.id, 'Twice');
    expect((await sendTo(late, JPG)).body.error).toContain('was cancelled');
    expect(await query(`SELECT file_id FROM wf_attachments WHERE target_id = ?`, [e.id])).toEqual([]);
  });

  it('stops with the connection that made it', async () => {
    const { id } = await createKey(owner, f({ name: 'Program' }));
    const e = await bill();
    const token = await makeLink({ ...claude, id }, { for: 'proof', entry_id: e.id, role: 'bill' });
    await revokeKey(owner, id);
    expect((await sendTo(token, PDF)).status).toBe(410);
    expect((await getEntry(e.id))!.files).toEqual([]);
  });

  it('takes the old records only while the import is open', async () => {
    const token = await makeLink(claude, { for: 'import' });
    expect((await sendTo(token, 'not json')).status).toBe(400);
    const bundle = JSON.stringify({ format: 'webfarm-panel/1', leads: [{ ref: 'row-1', company: 'Old Record Traders' }] });
    const first = await sendTo(token, bundle);
    expect(first.body.added).toMatchObject({ leads: { added: 1 } });
    expect((await sendTo(token, bundle)).body.added).toMatchObject({ leads: { added: 0, already: 1 } });
    await closeImport(owner);
    expect((await sendTo(token, bundle)).status).toBe(403);
    await openImport(owner);
  });
});

describe('opening a receipt', () => {
  it('needs a login', async () => {
    const id = await dropFile(owner, { name: 'bill.pdf', bytes: PDF });
    const stranger = await open(id);
    expect(stranger.status).toBe(401);
    expect(await stranger.text()).not.toContain('PDF');
    jar.set('wf_session', 'made.up.cookie');
    expect((await open(id)).status).toBe(401);
  });

  it('gives a partner the file, once per browser', async () => {
    const id = await dropFile(owner, { name: 'seal "bill" ரசீது.pdf', bytes: PDF, thumb: JPG });
    await signInAs('user_partner');
    const r = await open(id);
    expect(r.status).toBe(200);
    expect(Buffer.from(await r.arrayBuffer()).equals(PDF)).toBe(true);
    expect(r.headers.get('content-type')).toBe('application/pdf');
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    expect(r.headers.get('cache-control')).toContain('private');
    expect(r.headers.get('content-disposition')).toMatch(/^inline; filename="[\x20-\x7e]+"; filename\*=UTF-8''/);
    expect((await open(id, '?save')).headers.get('content-disposition')).toMatch(/^attachment/);
    expect((await open(id, '?v=thumb')).headers.get('content-type')).toBe('image/jpeg');
    expect((await open(id, '?v=view')).headers.get('content-type')).toBe('application/pdf');
    expect((await open(id, '', { 'if-none-match': r.headers.get('etag')! })).status).toBe(304);
    expect((await open('file_nothing')).status).toBe(404);
  });

  it('stops when the file is removed or the login ends', async () => {
    const id = await dropFile(owner, { name: 'bill.pdf', bytes: PDF });
    await signInAs('user_partner');
    expect((await open(id)).status).toBe(200);
    await expect(removeFile(partner, id)).rejects.toThrow();
    await signOutEverywhere('user_partner');
    expect((await open(id)).status).toBe(401);
    await signInAs('user_partner');
    await setUserActive(owner, 'user_partner', false);
    expect((await open(id)).status).toBe(401);
    await setUserActive(owner, 'user_partner', true);
    await removeFile(owner, id);
    await signInAs('user_owner');
    expect((await open(id)).status).toBe(404);
  });
});

describe('downloads', () => {
  it('need a login, and the full copy needs the owner', async () => {
    for (const what of ['money', 'companies', 'enquiries', 'subscribers', 'backup']) expect((await get(what)).status).toBe(401);
    await signInAs('user_partner');
    expect((await get('money')).status).toBe(200);
    expect((await get('backup')).status).toBe(403);
    expect((await get('toString')).status).toBe(404);
  });

  it('open in Excel without running anything', async () => {
    await createLead(owner, f({ company: '=HYPERLINK("https://evil.example","Open")', phone: '+91 555 0101', notes: 'Two\nlines, "quoted"' }));
    await signInAs('user_owner');
    const csv = Buffer.from(await (await get('companies')).arrayBuffer()).toString('utf8');
    expect(csv.startsWith('\uFEFFCompany,Contact')).toBe(true);
    expect(csv).toContain(`"'=HYPERLINK(""https://evil.example"",""Open"")"`);
    expect(csv).toContain(`'+91 555 0101`);
    expect(csv).toContain('"Two\nlines, ""quoted"""');
    const money = await (await get('money')).text();
    expect(money).toContain('Company seal,500');
    expect(money).toContain('Asha');
  });

  it('never put passwords, keys or passes in the full copy', async () => {
    await signInAs('user_owner');
    const r = await get('backup');
    expect(r.headers.get('content-disposition')).toMatch(/attachment; filename="webfarm-backup-\d{4}-\d\d-\d\d\.json"/);
    const text = await r.text();
    const copy = JSON.parse(text);
    expect(copy.wf_entries.length).toBeGreaterThan(2);
    expect(copy.wf_users).toBeUndefined();
    expect(copy.wf_tokens).toBeUndefined();
    expect(text).not.toMatch(/password_hash|opt_in_token|"hash"/);
  });
});

describe('sharing from the phone before its helper is ready', () => {
  it('asks for the photo once more', async () => {
    const { POST, GET } = await import('@/app/(panel)/share/in/route');
    expect(POST().headers.get('location')).toBe('/share?again=1');
    expect(GET().status).toBe(303);
  });
});

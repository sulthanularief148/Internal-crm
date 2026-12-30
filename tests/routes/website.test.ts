import { beforeEach, describe, expect, it, vi } from 'vitest';
import { freshDatabase, JPG, PDF } from '../db/setup';
import { exec, one, query } from '@/server/db';

/** What the website and the blog writer rely on. These answers must not change. */

const work: Promise<unknown>[] = [];
vi.mock('next/server', () => ({ after: (fn: () => Promise<unknown>) => void work.push(Promise.resolve().then(fn)) }));
const sent: { to: string; subject: string; html: string; replyTo?: string }[] = [];
vi.mock('nodemailer', () => ({ default: { createTransport: () => ({ sendMail: async (m: (typeof sent)[number]) => void sent.push(m) }) } }));

const KEY = 'only-for-local-tests-blog-writer-0123456789';
process.env.BLOG_API_KEY = KEY;
process.env.SMTP_USER = 'nobody@example.com';
process.env.SMTP_PASS = 'not-a-real-one';
process.env.PUBLIC_INTAKE_ORIGINS = 'https://preview.example.com/';

const SITE = 'https://panel.example.com';
let visitor = 0;
type Init = { method?: string; body?: unknown; headers?: Record<string, string> };
/** Each request comes from a new visitor, so limits do not mix between tests. */
function ask(path: string, { method = 'POST', body, headers = {} }: Init = {}): Request {
  const form = body instanceof FormData;
  return new Request(SITE + path, {
    method, body: body === undefined ? undefined : form ? body : JSON.stringify(body),
    headers: { 'x-real-ip': `10.0.0.${++visitor}`, host: 'panel.example.com', ...(form || body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
  });
}
const settle = async () => {
  await Promise.all(work.splice(0));
};

freshDatabase();
// Emails go out after the answer, so wait for those of the test before.
beforeEach(async () => {
  await settle();
  sent.length = 0;
});

describe('the contact form', async () => {
  const { POST, OPTIONS } = await import('@/app/api/inquiries/route');
  const good = { name: 'Farida Example', email: 'farida@example.com', description: 'We need a stock system.' };

  it('files an enquiry and answers the way the website expects', async () => {
    const r = await POST(ask('/api/inquiries', { body: { ...good, companyName: 'Example Traders', product: 'ERP', businessIndustry: 'Retail', budget: '₹1,00,000' }, headers: { origin: 'https://webfarmtech.com', 'user-agent': 'Mozilla/5.0 (Linux; Android 16) Chrome/140 Mobile Safari/537' } }));
    expect(r.status).toBe(201);
    expect(r.headers.get('access-control-allow-origin')).toBe('https://webfarmtech.com');
    const body = await r.json();
    expect(body).toMatchObject({ message: 'Proposal request filed successfully.', success: true, db: 'MySQL' });
    expect(body.lead_id).toMatch(/^WF-LEAD-[0-9A-Z]{6}$/);
    const row = await one<Record<string, string>>('SELECT * FROM leads WHERE lead_id = ?', [body.lead_id]);
    expect(row).toMatchObject({ name: 'Farida Example', company_name: 'Example Traders', service_required: 'ERP', industry: 'Retail', budget: '₹1,00,000', status: 'New', device: 'Mobile', browser: 'Chrome' });
  });

  it('writes to the team and to the visitor, with everything they typed made safe', async () => {
    await POST(ask('/api/inquiries', { body: { ...good, name: '<b>Eve</b>\r\nBcc: all@example.com', description: 'Hi <img src=x onerror=alert(1)>', phone: '555 0100', country_code: '+91' } }));
    await settle();
    expect(sent.map((m) => m.to)).toEqual(['quotes@webfarmtech.com, sales@webfarmtech.com', 'farida@example.com']);
    const [alert, reply] = sent;
    expect(alert.replyTo).toBe('farida@example.com');
    expect(alert.subject).toMatch(/^\[NEW LEAD WF-LEAD-[0-9A-Z]{6}\] <b>Eve<\/b> Bcc: all@example\.com - Software Consultation$/);
    expect(alert.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(alert.html).toContain('+91 555 0100');
    expect(alert.html).toMatch(/https:\/\/panel\.example\.com\/enquiries\/\d+/);
    expect(alert.html + reply.html).not.toMatch(/<b>Eve|<img/);
  });

  it('does not carry adverts typed as a name into someone else\'s inbox', async () => {
    await POST(ask('/api/inquiries', { body: { ...good, name: 'You won! See evil.example/now', service_required: 'Click https://evil.example', email: 'victim@example.com' } }));
    await settle();
    const reply = sent.find((m) => m.to === 'victim@example.com')!;
    expect(reply.html).toContain('Hello there,');
    expect(reply.subject + reply.html).not.toContain('evil.example');
    // The team still sees exactly what was typed.
    expect(sent[0].html).toContain('evil.example/now');
    for (const [name, greeting] of [['Dr. A.P.J. Example', 'Dr. A.P.J. Example'], ['முகமது', 'முகமது'], ['محمد', 'محمد'], ["Mary O'Neil-Rao", 'Mary O&#39;Neil-Rao'], ['www.evil.example', 'there'], ['x'.repeat(90), 'there']]) {
      sent.length = 0;
      await POST(ask('/api/inquiries', { body: { ...good, name, email: `${Math.random().toString(36).slice(2)}@example.com` } }));
      await settle();
      expect(sent[1].html).toContain(`Hello ${greeting},`);
    }
  });

  it('keeps the enquiry when the mail server is down', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const push = vi.spyOn(sent, 'push').mockImplementation(() => {
      throw new Error('mail is down');
    });
    const r = await POST(ask('/api/inquiries', { body: good }));
    await settle();
    push.mockRestore();
    expect(r.status).toBe(201);
    expect(error).toHaveBeenCalledTimes(2);
    error.mockRestore();
  });

  it('saves the files with it, whatever the website calls the fields', async () => {
    const form = new FormData();
    for (const [k, v] of Object.entries(good)) form.set(k, v);
    form.set('documentFile', new File([new Uint8Array(PDF)], 'scope.pdf'));
    form.set('images', new File([new Uint8Array(JPG)], 'shop.JPG'));
    const r = await POST(ask('/api/inquiries', { body: form }));
    expect(r.status).toBe(201);
    const row = await one<{ id: number; document_url: string; images_url: string; wireframes_url: string | null }>('SELECT id, document_url, images_url, wireframes_url FROM leads WHERE lead_id = ?', [(await r.json()).lead_id]);
    expect(row!.document_url).toMatch(/^\/files\/file_/);
    expect(row!.images_url).toMatch(/^\/files\/file_/);
    expect(row!.wireframes_url).toBeNull();
    expect(await query(`SELECT file_id FROM wf_attachments WHERE target_type = 'enquiry' AND target_id = ?`, [String(row!.id)])).toHaveLength(2);
  });

  it('refuses a file that is not what its name says, and saves nothing', async () => {
    const before = await one<{ n: number }>('SELECT COUNT(*) n FROM leads');
    for (const [name, bytes, words] of [['run.exe', 'MZ', 'File type .exe is not supported.'], ['page.pdf', '<html>', 'could not be read']] as const) {
      const form = new FormData();
      for (const [k, v] of Object.entries(good)) form.set(k, v);
      form.set('document', new File([bytes], name));
      const r = await POST(ask('/api/inquiries', { body: form }));
      expect(r.status).toBe(400);
      expect((await r.json()).message).toContain(words);
    }
    expect(await one<{ n: number }>('SELECT COUNT(*) n FROM leads')).toEqual(before);
  });

  it('asks for what is missing', async () => {
    const r = await POST(ask('/api/inquiries', { body: { name: 'Farida' }, headers: { origin: 'https://webfarmtech.com' } }));
    expect(r.status).toBe(400);
    expect(await r.json()).toMatchObject({ message: 'Name, Email, and Project Description are required.' });
    expect(r.headers.get('access-control-allow-origin')).toBe('https://webfarmtech.com');
    expect((await POST(new Request(`${SITE}/api/inquiries`, { method: 'POST', body: 'not json' }))).status).toBe(400);
  });

  it('thanks a robot and forgets it', async () => {
    const before = await one<{ n: number }>('SELECT COUNT(*) n FROM leads');
    const r = await POST(ask('/api/inquiries', { body: { ...good, hp_email: 'x' } }));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ message: 'Spam validation triggered.', success: true });
    expect(await one<{ n: number }>('SELECT COUNT(*) n FROM leads')).toEqual(before);
  });

  it('stops after ten in a quarter of an hour, and sends three confirmations at most to one address', async () => {
    const headers = { 'x-real-ip': '10.9.9.9' };
    for (let i = 0; i < 10; i++) expect((await POST(ask('/api/inquiries', { body: { ...good, email: 'same@example.com' }, headers }))).status).toBe(201);
    const r = await POST(ask('/api/inquiries', { body: good, headers }));
    expect(r.status).toBe(429);
    expect(await r.json()).toEqual({ message: 'Too many submissions. Please try again later.', success: false });
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await settle();
    quiet.mockRestore();
    expect(sent.filter((m) => m.to === 'same@example.com').length).toBeLessThanOrEqual(3);
  });

  it('opens to the website only', async () => {
    const from = (origin: string) => OPTIONS(ask('/api/inquiries', { method: 'OPTIONS', headers: { origin } })).headers.get('access-control-allow-origin');
    expect(from('https://webfarmtech.com')).toBe('https://webfarmtech.com');
    expect(from('https://preview.example.com')).toBe('https://preview.example.com');
    expect(from('https://webfarmtech.com.example.net')).toBeNull();
  });
});

describe('the newsletter', async () => {
  const { POST } = await import('@/app/api/subscribers/route');
  const { GET } = await import('@/app/api/subscribers/verify/route');

  it('signs someone up, and counts them once they open the link', async () => {
    const r = await POST(ask('/api/subscribers', { body: { name: 'Omar <i>', email: 'Omar@Example.com', gdpr_consent: true } }));
    expect(r.status).toBe(201);
    const body = await r.json();
    expect(body).toMatchObject({ message: 'Subscription logged. Please verify your email.', success: true, db: 'MySQL' });
    await settle();
    const link = /href="([^"]*verify[^"]*)"/.exec(sent[0].html)![1];
    expect(sent[0].to).toBe('omar@example.com');
    expect(link).toMatch(/^https:\/\/panel\.example\.com\/api\/subscribers\/verify\?token=WF-TOKEN-/);

    const open = await GET(ask(new URL(link).pathname + new URL(link).search, { method: 'GET' }));
    expect(open.status).toBe(200);
    const page = await open.text();
    expect(page).toContain('You are subscribed');
    expect(page).not.toContain('Omar <i>');
    expect(await one('SELECT status, double_opt_in FROM subscribers WHERE subscriber_id = ?', [body.subscriber_id])).toEqual({ status: 'Active', double_opt_in: 1 });
    await settle();
    expect(sent.map((m) => m.subject)).toEqual(['Verify your newsletter subscription to WebFarm Technovate', 'Welcome to WebFarm Technovate community!']);

    expect(await (await GET(ask(new URL(link).pathname + new URL(link).search, { method: 'GET' }))).text()).toContain('already subscribed');
    await settle();
    expect(sent).toHaveLength(2);
  });

  it('greets by name only when it reads like one', async () => {
    await POST(ask('/api/subscribers', { body: { name: 'Free money: bit.example/x', email: 'someone.else@example.com', gdpr_consent: true } }));
    await settle();
    expect(sent[0].html).toContain('Hello there,');
    expect(sent[0].html).not.toContain('bit.example');
  });

  it('says so when the address is already there, wrong or missing', async () => {
    const again = await POST(ask('/api/subscribers', { body: { name: 'Omar', email: 'omar@example.com' } }));
    expect(again.status).toBe(400);
    expect(await again.json()).toMatchObject({ message: 'This email is already subscribed.' });
    expect((await POST(ask('/api/subscribers', { body: { name: 'Omar' } }))).status).toBe(400);
    expect((await POST(ask('/api/subscribers', { body: { name: 'Omar', email: 'omar at example' } }))).status).toBe(400);
    expect((await GET(ask('/api/subscribers/verify?token=nothing', { method: 'GET' }))).status).toBe(404);
  });
});

describe('the blog writer', async () => {
  const blogs = await import('@/app/api/blogs/route');
  const drafts = await import('@/app/api/blogs/drafts/route');
  const key = { 'x-api-key': KEY };
  const article = {
    title: 'Five Signs: Your Stock List Is Lying!', category: 'ops', summary: 'Short.', author: 'WebFarm Technovate', read_time: '6 min read', banner_url: 'https://images.example.com/a.jpg',
    seo_keywords: 'stock', meta_description: 'About stock.', sections: [{ subtitle: 'One', text: 'Text', image_url: '' }],
  };

  it('needs its key', async () => {
    for (const r of [
      await blogs.GET(ask('/api/blogs', { method: 'GET' })),
      await blogs.POST(ask('/api/blogs', { body: article, headers: { 'x-api-key': `${KEY.slice(0, -1)}x` } })),
      await drafts.POST(ask('/api/blogs/drafts', { body: article })),
      await blogs.DELETE(ask('/api/blogs?id=1', { method: 'DELETE', headers: { 'x-api-key': '' } })),
    ]) {
      expect(r.status).toBe(401);
      expect(await r.json()).toEqual({ message: 'Unauthorized', success: false });
    }
  });

  it('publishes, lists, changes and removes an article', async () => {
    const made = await blogs.POST(ask('/api/blogs', { body: article, headers: key }));
    expect(made.status).toBe(201);
    const { slug, ...rest } = await made.json();
    expect(rest).toEqual({ message: 'Blog post created successfully.', success: true, db: 'MySQL' });
    expect(slug).toMatch(/^five-signs-your-stock-list-is-lying-\d{1,3}$/);

    const list = await (await blogs.GET(ask('/api/blogs', { method: 'GET', headers: key }))).json();
    const post = list.blogs.find((b: { slug: string }) => b.slug === slug);
    expect(post).toMatchObject({ title: article.title, category: 'ops', views: 0, banner_url: article.banner_url });
    expect(JSON.parse(post.sections)).toEqual(article.sections);

    const changed = await blogs.PATCH(ask('/api/blogs', { method: 'PATCH', body: { id: post.id, summary: 'Longer.' }, headers: key }));
    expect(await changed.json()).toEqual({ message: 'Blog updated successfully.', success: true, db: 'MySQL' });
    expect(await one('SELECT summary, title FROM blogs WHERE id = ?', [post.id])).toEqual({ summary: 'Longer.', title: article.title });
    expect((await blogs.PATCH(ask('/api/blogs', { method: 'PATCH', body: { id: 999, summary: 'x' }, headers: key }))).status).toBe(404);
    expect((await blogs.PATCH(ask('/api/blogs', { method: 'PATCH', body: { summary: 'x' }, headers: key }))).status).toBe(400);

    expect((await blogs.DELETE(ask(`/api/blogs?id=${post.id}`, { method: 'DELETE', headers: key }))).status).toBe(200);
    expect(await one('SELECT id FROM blogs WHERE id = ?', [post.id])).toBeNull();
    expect(await query(`SELECT kind, actor FROM wf_activity WHERE target_type = 'post' ORDER BY id`)).toEqual([
      { kind: 'published', actor: 'Blog writer' }, { kind: 'edited', actor: 'Blog writer' }, { kind: 'removed', actor: 'Blog writer' },
    ]);
  });

  it('says which fields are missing', async () => {
    const r = await blogs.POST(ask('/api/blogs', { body: { title: 'Only a title' }, headers: key }));
    expect([r.status, (await r.json()).message]).toEqual([400, 'Missing required blog fields.']);
  });

  it('saves a draft for review', async () => {
    const r = await drafts.POST(ask('/api/blogs/drafts', { body: { ...article, category: 'AI', author: undefined, read_time: undefined, slug: 'My Own Slug' }, headers: key }));
    expect(r.status).toBe(201);
    const body = await r.json();
    expect(body).toEqual({ success: true, id: body.id, slug: 'my-own-slug', status: 'draft' });
    expect(await one('SELECT author, read_time, category, source FROM blog_drafts WHERE id = ?', [body.id])).toEqual({ author: 'WebFarm Technovate', read_time: '5 min read', category: 'ai', source: 'automation' });
    const bad = await drafts.POST(ask('/api/blogs/drafts', { body: { title: 'x', category: 'news', banner_url: 'http://a.b/c.jpg', sections: [] }, headers: key }));
    expect(bad.status).toBe(400);
    expect((await bad.json()).message).toBe('Invalid or missing: summary (1-2000 chars); category (one of engineering, ai, ops); banner_url (https URL); sections (1-30 items of { subtitle, text, image_url })');
  });

  it('stops after ten in a quarter of an hour', async () => {
    const headers = { ...key, 'x-real-ip': '10.8.8.8' };
    for (let i = 0; i < 10; i++) expect((await blogs.GET(ask('/api/blogs', { method: 'GET', headers }))).status).toBe(200);
    expect((await blogs.GET(ask('/api/blogs', { method: 'GET', headers }))).status).toBe(429);
    await exec('DELETE FROM wf_attempts');
  });
});

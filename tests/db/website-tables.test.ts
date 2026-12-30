import mysql from 'mysql2/promise';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { freshDatabase, owner } from './setup';
import { closeForTests, exec, one, query } from '@/server/db';
import { backup, enquiriesCsv, subscribersCsv } from '@/server/backup';
import { enquiryToPipeline, getEnquiry, listEnquiries } from '@/server/enquiries';
import { getLead } from '@/server/leads';
import { search } from '@/server/search';
import { listSubscribers, subscriberCounts } from '@/server/subscribers';

/**
 * webfarmtech.com never calls the panel. It saves enquiries and newsletter
 * sign-ups into the shared tables by itself, with the statements below, copied
 * from its src/lib/db.ts. When one of them fails, the website keeps the message
 * in a file on its own server and tells the visitor all is well.
 */
let website: mysql.Connection;

const contactForm = (v: Record<string, string | null>, at: string) =>
  website.execute<mysql.ResultSetHeader>(
    `INSERT INTO leads
      (name, company_name, job_title, email, phone, country_code, country, state, city,
       service_required, industry, company_size, description, required_features,
       existing_website, preferred_technology, preferred_timeline, contact_preference,
       budget, document_url, images_url, wireframes_url,
       user_country, browser, device,
       utm_source, utm_medium, utm_campaign, utm_term, utm_content,
       referral_source, ip_address, status, priority, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', 'Medium', ?)`,
    [
      v.name, v.company_name ?? null, null, v.email, v.phone ?? null, v.country_code ?? null, 'India', null, null, v.service_required ?? 'Software Consultation', null, null, v.description, null,
      null, null, null, null, 'Not specified', v.document_url ?? null, null, null, null, 'Chrome', 'Mobile', null, null, null, null, null, 'https://webfarmtech.com/contact', '203.0.113.9', at,
    ],
  );

const newsletterForm = (email: string, name: string | null, token: string, at: string) =>
  website.execute(`INSERT INTO subscribers (email, name, status, verify_token, subscribed_at) VALUES (?, ?, 'Pending', ?, ?)`, [email, name, token, at]);

async function newsletterLink(token: string) {
  const [rows] = await website.execute<mysql.RowDataPacket[]>('SELECT id, name, email FROM subscribers WHERE verify_token = ?', [token]);
  await website.execute("UPDATE subscribers SET status = 'Verified', verify_token = NULL WHERE id = ?", [rows[0].id]);
}

const columnsOf = async (table: string) => (await query<{ c: string }>('SELECT column_name c FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ?', [table])).map((r) => r.c);

/** What happens when a server starts with the new version of the panel. */
async function start(where?: string) {
  if (where) process.env.VERCEL_ENV = where;
  else delete process.env.VERCEL_ENV;
  await exec(`UPDATE wf_meta SET v = '1' WHERE k = 'schema'`);
  await closeForTests();
  await query('SELECT 1');
}

/** The two tables as the live database had them on 30 December 2026, with made-up rows. */
const BEFORE = [
  `CREATE TABLE leads (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY, lead_id VARCHAR(50) NOT NULL, name VARCHAR(255) NOT NULL, company_name VARCHAR(255) NULL, job_title VARCHAR(255) NULL,
    email VARCHAR(255) NOT NULL, phone VARCHAR(50) NULL, country_code VARCHAR(10) NULL, country VARCHAR(100) NULL, state VARCHAR(100) NULL, city VARCHAR(100) NULL,
    service_required VARCHAR(255) NOT NULL, industry VARCHAR(255) NULL, company_size VARCHAR(100) NULL, description TEXT NOT NULL, required_features TEXT NULL,
    existing_website VARCHAR(255) NULL, preferred_technology VARCHAR(255) NULL, preferred_timeline VARCHAR(100) NULL, contact_preference VARCHAR(100) NULL, budget VARCHAR(100) NULL,
    document_url VARCHAR(500) NULL, images_url VARCHAR(500) NULL, wireframes_url VARCHAR(500) NULL, status VARCHAR(50) NULL DEFAULT 'New', priority VARCHAR(50) NULL DEFAULT 'Medium',
    assigned_executive VARCHAR(255) NULL DEFAULT 'Unassigned', internal_notes TEXT NULL, reminders TEXT NULL, activity_history TEXT NULL, user_country VARCHAR(100) NULL,
    browser VARCHAR(255) NULL, device VARCHAR(100) NULL, utm_source VARCHAR(100) NULL, utm_medium VARCHAR(100) NULL, utm_campaign VARCHAR(100) NULL, utm_term VARCHAR(100) NULL,
    utm_content VARCHAR(100) NULL, referral_source VARCHAR(255) NULL, ip_address VARCHAR(100) NULL, created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP, tenant_id INT(11) NULL,
    UNIQUE KEY lead_id (lead_id)
  )`,
  `CREATE TABLE subscribers (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY, subscriber_id VARCHAR(50) NOT NULL, name VARCHAR(255) NOT NULL, email VARCHAR(255) NOT NULL, gdpr_consent TINYINT(4) NULL DEFAULT 1,
    double_opt_in TINYINT(4) NULL DEFAULT 0, opt_in_token VARCHAR(100) NULL, status VARCHAR(50) NULL DEFAULT 'Pending', created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP, tenant_id INT(11) NULL,
    UNIQUE KEY subscriber_id (subscriber_id), UNIQUE KEY email (email)
  )`,
  `INSERT INTO leads (id, lead_id, name, email, service_required, description, budget, created_at) VALUES (24, '', 'Kabir Example', 'kabir@example.com', 'Software Consultation', 'A stock system for three shops.', 'Not specified', '2026-08-30 18:04:10')`,
  `INSERT INTO subscribers (subscriber_id, name, email, opt_in_token, status, created_at) VALUES ('WF-SUB-AAAAAA', 'Meera Example', 'meera@example.com', 'WF-TOKEN-a', 'Pending', '2026-12-08 10:11:12')`,
];

freshDatabase();

describe('what the website saves by itself', () => {
  beforeAll(async () => {
    await query('SELECT 1');
    website = await mysql.createConnection({ host: process.env.MYSQL_HOST, port: Number(process.env.MYSQL_PORT), user: process.env.MYSQL_USER, password: process.env.MYSQL_PASSWORD, database: process.env.MYSQL_DATABASE });
    // The live server accepts a date with a Z at the end, and so must this one.
    await website.query(`SET SESSION sql_mode = 'NO_ENGINE_SUBSTITUTION'`);
    for (const sql of ['DROP TABLE leads', 'DROP TABLE subscribers', ...BEFORE]) await exec(sql);
  });
  afterAll(() => {
    delete process.env.VERCEL_ENV;
    return website.end();
  });

  it('is read as it is on a preview, which shares the live database and must not change it', async () => {
    await start('preview');
    expect(await columnsOf('subscribers')).not.toContain('verify_token');
    expect((await listEnquiries()).rows.map((r) => [r.lead_id, r.name])).toEqual([['24', 'Kabir Example']]);
    expect((await listSubscribers()).rows.map((r) => [r.subscriber_id, r.status])).toEqual([['WF-SUB-AAAAAA', 'Pending']]);
  });

  it('has a place for all of it once the panel has started, even when two servers start', async () => {
    await start('production');
    await start('production');
    expect(await columnsOf('subscribers')).toEqual(expect.arrayContaining(['verify_token', 'subscribed_at']));
    expect(await one('SELECT v FROM wf_meta WHERE k = ?', ['schema'])).toEqual({ v: '2' });
  });

  it('shows every enquiry, with the number the visitor was given', async () => {
    const [a] = await contactForm({ name: 'Farida Example', company_name: 'Example Traders', email: 'farida@example.com', phone: '9000000051', country_code: '+91', description: 'We need a till.' }, '2026-12-30T06:14:07.123Z');
    const [b] = await contactForm({ name: 'Omar Example', email: 'omar@example.com', description: 'A site for my school.', document_url: '/uploads/1-plan.pdf' }, '2026-12-30T06:20:00.000Z');
    expect([a.insertId, b.insertId]).toEqual([25, 26]);

    const { rows, total } = await listEnquiries();
    expect(total).toBe(3);
    expect(rows.map((r) => [r.lead_id, r.name, r.status, r.created_at])).toEqual([
      ['26', 'Omar Example', 'New', '2026-12-30T06:20:00Z'],
      ['25', 'Farida Example', 'New', '2026-12-30T06:14:07Z'],
      ['24', 'Kabir Example', 'New', '2026-08-30T18:04:10Z'],
    ]);
    expect(await getEnquiry(25)).toMatchObject({ lead_id: '25', company_name: 'Example Traders', created_at: '2026-12-30T06:14:07Z' });
    expect((await listEnquiries({ q: '25' })).rows.map((r) => r.name)).toEqual(['Farida Example']);
    expect((await search('omar')).map((h) => h.href)).toEqual(['/enquiries/26']);
    expect(await enquiriesCsv()).toContain('25,2026-12-30T06:14:07Z,Farida Example,Example Traders');
  });

  it('puts such an enquiry into the pipeline without talking about a budget nobody gave', async () => {
    const { id } = await enquiryToPipeline(owner, 25);
    expect(await getLead(id)).toMatchObject({ company: 'Example Traders', offer: 'Software Consultation', email: 'farida@example.com' });
    // No longer new, and it does not claim that somebody contacted them.
    expect((await getEnquiry(25))!.status).toBe('Qualified');
  });

  it('counts a newsletter reader once they have opened the link, with or without a name', async () => {
    await newsletterForm('lina@example.com', null, 'token-1', '2026-12-30T06:30:00.000Z');
    await newsletterForm('noor@example.com', 'Noor', 'token-2', '2026-12-30T06:31:00.000Z');
    expect(await subscriberCounts()).toMatchObject({ active: 0, pending: 3 });
    await newsletterLink('token-1');
    expect(await subscriberCounts()).toMatchObject({ active: 1, pending: 2 });

    const { rows } = await listSubscribers();
    const today = new Date().toISOString().slice(0, 10);
    expect(rows.map((r) => [r.email, r.name, r.status, r.created_at.slice(0, 10)])).toEqual([
      ['noor@example.com', 'Noor', 'Pending', today],
      ['lina@example.com', null, 'Active', today],
      ['meera@example.com', 'Meera Example', 'Pending', '2026-12-08'],
    ]);
    expect(rows[2].created_at).toBe('2026-12-08T10:11:12Z');
    expect(new Set(rows.map((r) => r.subscriber_id)).size).toBe(3);
    expect((await listSubscribers({ status: 'Active' })).rows.map((r) => r.email)).toEqual(['lina@example.com']);
    expect(await subscribersCsv()).toContain(',lina@example.com,Active,');
    // The website relies on this one to say "already subscribed".
    await expect(newsletterForm('lina@example.com', null, 'token-3', '2026-12-30T06:40:00.000Z')).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });

  it('never puts a confirmation token into a backup', async () => {
    expect(await one<{ n: number }>('SELECT COUNT(*) n FROM subscribers WHERE verify_token IS NOT NULL')).toEqual({ n: 1 });
    const copy = JSON.stringify(await backup(owner));
    expect(copy).toContain('noor@example.com');
    expect(copy).not.toMatch(/token-2|WF-TOKEN-a/);
  });
});

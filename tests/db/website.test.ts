import { describe, expect, it } from 'vitest';
import { todayIn } from '@/lib/dates';
import { exec, one, query } from '@/server/db';
import {
  blogStats, discardDraft, getDraft, getPost, insertDraft, listDrafts, listPosts, parseSections, publishDraft, publishPost, saveDraft, unpublishPost, updatePost,
} from '@/server/blogs';
import { addEnquiryNote, enquiryToPipeline, getEnquiry, insertEnquiry, listEnquiries, readNotes, removeEnquiry, updateEnquiry } from '@/server/enquiries';
import { historyOf } from '@/server/activity';
import { createLead, getLead } from '@/server/leads';
import { search } from '@/server/search';
import { insertSubscriber, listSubscribers, removeSubscriber, subscriberCounts, verifySubscriber } from '@/server/subscribers';
import { claude, f, freshDatabase, owner, partner, PDF } from './setup';

freshDatabase();

const POST = {
  title: 'How to plan a shop website', category: 'engineering', summary: 'A short guide.', author: 'WebFarm Technovate', read_time: '5 min read',
  sections: JSON.stringify([{ subtitle: 'Start', text: 'Begin with the products.', image_url: '' }]),
};
const FULL = { ...POST, slug: 'x', banner_url: null, seo_keywords: null, meta_description: null };

describe('enquiries from the website', () => {
  let id = 0;

  it('keeps everything the visitor sent, with the file', async () => {
    const made = await insertEnquiry(
      { name: 'Farah', email: 'farah@example.com', phone: '98765 43210', company_name: 'Farah Cakes', service_required: 'Website', description: 'I need a shop.', budget: 'Under ₹25,000', city: 'Trichy', utm_source: 'x'.repeat(400) },
      [{ key: 'document', upload: { name: 'plan.pdf', bytes: PDF } }],
    );
    id = made.id;
    expect(made.lead_id).toMatch(/^WF-LEAD-[0-9A-Z]{6}$/);
    const e = (await getEnquiry(id))!;
    expect(e).toMatchObject({ name: 'Farah', budget: 'Under ₹25,000', status: 'New', priority: 'Medium', assigned_executive: 'Unassigned', pipeline_id: null });
    expect(e.utm_source!.length).toBe(100);
    expect(e.files).toHaveLength(1);
    expect(e.document_url).toBe(`/files/${e.files[0].id}`);
  });

  it('changes only status, priority and owner', async () => {
    await updateEnquiry(partner, id, f({ status: 'Qualified', priority: 'High', email: 'other@example.com' }));
    expect(await getEnquiry(id)).toMatchObject({ status: 'Qualified', priority: 'High', email: 'farah@example.com' });
    await expect(updateEnquiry(partner, id, f({ status: 'Maybe' }))).rejects.toThrow('should be one of');
  });

  it('adds to notes made in the old panel', async () => {
    await exec('UPDATE leads SET internal_notes = ? WHERE id = ?', ['Called once, no answer', id]);
    await addEnquiryNote(partner, id, f({ note: 'Called again' }));
    expect(readNotes((await getEnquiry(id))!.internal_notes).map((n) => n.text)).toEqual(['Called once, no answer', 'Called again']);
    expect(readNotes('[{"text":"a"},{"no":1},null]')).toEqual([{ text: 'a' }]);
    expect(readNotes(null)).toEqual([]);
  });

  it('turns an enquiry into a company in the pipeline, once', async () => {
    const { id: lead, known } = await enquiryToPipeline(owner, id);
    expect(known).toBe(false);
    expect(await enquiryToPipeline(owner, id)).toEqual({ id: lead, known: true });
    expect(await getLead(lead)).toMatchObject({ company: 'Farah Cakes', contact_name: 'Farah', stage: 'Warm', enquiry_id: id, noticed: 'I need a shop.' });
    expect((await listEnquiries()).rows[0].pipeline_id).toBe(lead);
  });

  it('is found by search, together with the company', async () => {
    for (const text of ['farah', '+919876543210']) expect((await search(text)).map((h) => h.type).sort()).toEqual(['enquiry', 'lead']);
    expect((await listEnquiries({ q: '098765 43210' })).total).toBe(1);
    expect(await search('x')).toEqual([]);
  });

  it('joins an enquiry to a company we already know', async () => {
    const known = await createLead(owner, f({ company: 'Ivory Interiors', phone: '+91 00000 11122', stage: 'Contacted' }));
    const { id: second } = await insertEnquiry({ name: 'Imran', email: 'imran@example.com', phone: '0000011122', company_name: 'Ivory Interior Works', service_required: 'Website', description: 'We need a new site.', budget: 'Not sure' }, []);
    expect(await enquiryToPipeline(partner, second)).toEqual({ id: known, known: true });
    // What we knew stays, and what was empty is filled in from the enquiry.
    expect(await getLead(known)).toMatchObject({ company: 'Ivory Interiors', stage: 'Contacted', enquiry_id: second, phone: '+91 00000 11122', contact_name: 'Imran', email: 'imran@example.com', website: null });
    const note = (await historyOf('lead', known)).find((h) => h.kind === 'note')!;
    expect(note.actor).toBe('Bilal');
    expect(note.detail).toContain('We need a new site.');
    expect((await listEnquiries({ q: 'imran' })).rows[0].pipeline_id).toBe(known);
  });

  it('keeps an enquiry on the list for today until someone answers it', async () => {
    const { id: fresh } = await insertEnquiry({ name: 'Hema', email: 'hema@example.com', service_required: 'Online shop', description: 'Can you call me?', budget: 'Not sure' }, []);
    const { id: lead } = await enquiryToPipeline(claude, fresh);
    expect(await getLead(lead)).toMatchObject({ company: 'Hema', stage: 'Warm', next_step: 'Answer their enquiry', next_date: todayIn() });
    // Nobody has contacted them yet, so the enquiry does not say so either.
    expect((await getEnquiry(fresh))!.status).toBe('Qualified');
  });

  it('keeps the plan we had when a company we know writes again', async () => {
    const known = await createLead(owner, f({ company: 'Jade Jewels', email: 'jade@example.com', stage: 'Call booked', next_step: 'Show the first design', next_date: '2030-01-07', next_time: '16:30' }));
    const { id: more } = await insertEnquiry({ name: 'Jaya', email: 'jade@example.com', service_required: 'Mobile app', description: 'We also need an app.', budget: 'Not sure' }, []);
    await enquiryToPipeline(owner, more);
    expect(await getLead(known)).toMatchObject({ stage: 'Call booked', next_step: 'Answer their new enquiry. Then: Show the first design, 7 Jan 2030 at 4:30 pm', next_date: todayIn(), next_time: null });
  });

  it('opens a client or a lost company again when they write about something new', async () => {
    for (const [company, stage] of [['Kiln Pottery', 'Won'], ['Lotus Lamps', 'Lost']]) {
      const email = `${company.slice(0, 4).toLowerCase()}@example.com`;
      const known = await createLead(owner, f({ company, email, stage }));
      const { id: again } = await insertEnquiry({ name: 'Kiran', email, service_required: 'Website', description: 'A second site, please.', budget: 'Not sure' }, []);
      await enquiryToPipeline(owner, again);
      expect(await getLead(known)).toMatchObject({ company, stage: 'Warm', next_step: 'Answer their new enquiry', next_date: todayIn() });
      expect((await historyOf('lead', known)).map((h) => h.summary)).toContain(`Moved from ${stage} to Warm`);
    }
  });

  it('removes a person for good, with their files', async () => {
    await expect(removeEnquiry(partner, id)).rejects.toThrow('Only the owner');
    await removeEnquiry(owner, id);
    expect(await getEnquiry(id)).toBeNull();
    expect((await one<{ n: number }>('SELECT COUNT(*) n FROM wf_blobs'))!.n).toBe(0);
  });
});

describe('subscribers', () => {
  it('confirms an address once, without a login', async () => {
    const s = await insertSubscriber({ name: 'Gita', email: 'gita@example.com', gdpr_consent: true });
    await expect(insertSubscriber({ name: 'Gita', email: 'gita@example.com', gdpr_consent: true })).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
    expect(await verifySubscriber('wrong')).toBeNull();
    expect((await verifySubscriber(s.opt_in_token))!.state).toBe('done');
    expect((await verifySubscriber(s.opt_in_token))!.state).toBe('again');
    expect(await subscriberCounts()).toEqual({ active: 1, pending: 0, month: 1 });
    const { rows } = await listSubscribers({ q: 'gita' });
    expect(JSON.stringify(rows)).not.toContain('WF-TOKEN');
    await expect(removeSubscriber(claude, rows[0].id)).rejects.toThrow('Only the owner');
    await removeSubscriber(owner, rows[0].id);
    expect((await listSubscribers()).total).toBe(0);
  });
});

describe('blog', () => {
  it('publishes a draft in one step, and never twice', async () => {
    const id = await insertDraft(claude, { ...FULL, slug: 'plan-a-shop', source: 'automation' });
    expect((await listDrafts())[0]).toMatchObject({ id, source: 'automation' });
    await expect(publishDraft(claude, id)).rejects.toThrow('Only the owner');
    await expect(publishDraft(partner, id)).rejects.toThrow('Only the owner');
    expect((await publishDraft(owner, id)).slug).toBe('plan-a-shop');
    await expect(publishDraft(owner, id)).rejects.toThrow('already be published');
    expect((await listPosts()).map((p) => p.slug)).toEqual(['plan-a-shop']);
    expect(await listDrafts()).toEqual([]);
  });

  it('gives a second post with the same name its own address', async () => {
    const id = await insertDraft(owner, { ...FULL, slug: 'plan-a-shop', source: 'manual' });
    expect((await publishDraft(owner, id)).slug).toMatch(/^plan-a-shop-\d{3}$/);
  });

  it('publishes a reviewed draft with the changes made', async () => {
    const draft = await saveDraft(partner, f(POST));
    await saveDraft(partner, f({ ...POST, title: 'How to plan any website' }), draft);
    expect((await getDraft(draft))!.title).toBe('How to plan any website');
    const post = await publishPost(owner, f({ ...POST, title: 'How to plan websites' }), draft);
    expect(post.slug).toBe('how-to-plan-a-shop-website');
    expect(await getDraft(draft)).toBeNull();
    expect((await getPost(post.id))!.title).toBe('How to plan websites');
  });

  it('checks what is written before it goes on the website', async () => {
    await expect(publishPost(owner, f({ ...POST, title: '' }))).rejects.toThrow('Title is needed');
    await expect(publishPost(owner, f({ ...POST, sections: '[]' }))).rejects.toThrow('at least one section');
    await expect(publishPost(owner, f({ ...POST, banner_url: 'javascript:alert(1)' }))).rejects.toThrow('https://');
    await expect(publishPost(owner, f({ ...POST, sections: JSON.stringify([{ text: 'a', image_url: 'http://x.com/a.png' }]) }))).rejects.toThrow('https://');
  });

  it('keeps the text as a draft when a post is taken down', async () => {
    const p = (await listPosts())[0];
    await expect(unpublishPost(partner, p.id)).rejects.toThrow('Only the owner');
    await unpublishPost(owner, p.id);
    expect(await getPost(p.id)).toBeNull();
    const d = (await listDrafts())[0];
    expect(d.title).toBe(p.title);
    await discardDraft(owner, d.id);
    expect(await listDrafts()).toEqual([]);
  });

  it('saves edits to a live post', async () => {
    const p = (await listPosts())[0];
    await expect(updatePost(claude, p.id, f(POST))).rejects.toThrow('Only the owner');
    await updatePost(owner, p.id, f({ ...POST, summary: 'Better words' }));
    expect(await getPost(p.id)).toMatchObject({ summary: 'Better words', slug: p.slug, created_at: p.created_at });
  });

  it('reads old posts that hold plain text', () => {
    expect(parseSections('Just words')).toEqual([{ subtitle: '', text: 'Just words', image_url: '' }]);
    expect(parseSections('[{"text":"a"}]')).toEqual([{ subtitle: '', text: 'a', image_url: '' }]);
  });

  it('counts only visits that were really recorded', async () => {
    expect(await blogStats('2026-01-01')).toEqual({ total: 0, days: [], devices: [], countries: [], sources: [] });
    await query('SELECT 1');
    for (const [device, referer] of [['Mobile', 'https://www.google.com/'], [null, null], ['Mobile', 'https://www.linkedin.com/x']] as const) {
      await exec('INSERT INTO blog_analytics (slug, device, referer, timestamp) VALUES (?, ?, ?, ?)', ['a', device, referer, '2026-12-20T10:00:00.000Z']);
    }
    const s = await blogStats('2026-01-01');
    expect(s.devices).toEqual([{ name: 'Mobile', n: 2 }, { name: 'Not recorded', n: 1 }]);
    expect(s.sources.map((x) => x.name).sort()).toEqual(['Google', 'LinkedIn', 'Typed in or unknown']);
    expect(s.days).toEqual([{ day: '2026-12-20', n: 3 }]);
  });
});

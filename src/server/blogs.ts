import 'server-only';
import { randomInt } from 'node:crypto';
import { Fields, PanelError } from '@/lib/fields';
import { BLOG_CATEGORIES } from '@/lib/enquiries';
import { changed, listWords, must, record, type Actor } from './actor';
import { assignments, now, one, query, tx, type Param } from './db';

export interface Section {
  subtitle: string;
  text: string;
  image_url: string;
}

export interface PostRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  author: string;
  read_time: string;
  views: number;
  created_at: string;
}

export interface Post extends PostRow {
  summary: string;
  banner_url: string | null;
  seo_keywords: string | null;
  meta_description: string | null;
  sections: string;
}

export interface DraftRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  source: string;
  created_at: string;
}

export type Draft = Omit<Post, 'views'> & { source: string };

const ROW = 'id, slug, title, category, author, read_time, views, created_at';
const FULL = `${ROW}, summary, banner_url, seo_keywords, meta_description, sections`;
const DRAFT = 'id, slug, title, category, summary, banner_url, author, read_time, seo_keywords, meta_description, sections, source, created_at';

export function listPosts(): Promise<PostRow[]> {
  return query<PostRow>(`SELECT ${ROW} FROM blogs ORDER BY created_at DESC LIMIT 1000`);
}

/** Every column, the way the automatic writer has always received them. */
export function listFullPosts(): Promise<Record<string, unknown>[]> {
  return query('SELECT * FROM blogs ORDER BY created_at DESC');
}

export function getPost(id: number): Promise<Post | null> {
  return one<Post>(`SELECT ${FULL} FROM blogs WHERE id = ?`, [id]);
}

export function listDrafts(): Promise<DraftRow[]> {
  return query<DraftRow>('SELECT id, slug, title, category, summary, source, created_at FROM blog_drafts ORDER BY created_at DESC LIMIT 200');
}

export function getDraft(id: number): Promise<Draft | null> {
  return one<Draft>(`SELECT ${DRAFT} FROM blog_drafts WHERE id = ?`, [id]);
}

export function slugify(title: string): string {
  return title
    .toLowerCase().trim().replace(/[^a-z0-9 -]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 200);
}

/** Sections are stored as JSON. Very old posts hold plain text instead. */
export function parseSections(raw: string): Section[] {
  try {
    const list = JSON.parse(raw) as unknown;
    if (Array.isArray(list)) {
      return list.map((s) => ({
        subtitle: String((s as Section)?.subtitle ?? ''),
        text: String((s as Section)?.text ?? ''),
        image_url: String((s as Section)?.image_url ?? ''),
      }));
    }
  } catch {
    /* plain text */
  }
  return [{ subtitle: '', text: raw, image_url: '' }];
}

/** An https address, or a path on the website itself such as /og-image.png. */
function okImage(v: string): boolean {
  if (/^\/[^/\\]/.test(v)) return true;
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
}

/** What the editor sends. The sections arrive as JSON in one field. */
export function readPost(f: Fields) {
  const image = (key: string, label: string) => {
    const t = f.text(key, { label, max: 255 });
    return t && !okImage(t) ? f.fail(key, `${label} should start with https://`) : t;
  };
  const v = {
    title: f.text('title', { label: 'Title', required: true }),
    category: f.choice('category', BLOG_CATEGORIES, { label: 'Category', required: true }),
    summary: f.text('summary', { label: 'Summary', required: true, max: 2000 }),
    banner_url: image('banner_url', 'Banner image'),
    author: f.text('author', { label: 'Author', required: true, max: 100 }),
    read_time: f.text('read_time', { label: 'Read time', required: true, max: 20 }),
    seo_keywords: f.text('seo_keywords', { label: 'Search words', max: 1000 }),
    meta_description: f.text('meta_description', { label: 'Google description', max: 500 }),
    sections: undefined as string | undefined,
  };
  const raw = f.text('sections', { label: 'Sections', required: true, max: 400_000 });
  if (raw) {
    const list = parseSections(raw).map((s) => ({ subtitle: s.subtitle.trim(), text: s.text.trim(), image_url: s.image_url.trim() })).filter((s) => s.text || s.subtitle || s.image_url);
    if (!list.length) f.fail('sections', 'Write at least one section');
    else if (list.length > 60) f.fail('sections', 'Use 60 sections at most');
    else if (list.some((s) => !s.text)) f.fail('sections', 'Every section needs text');
    else if (list.some((s) => s.image_url && !okImage(s.image_url))) f.fail('sections', 'Section pictures should start with https://');
    else v.sections = JSON.stringify(list);
  }
  return v;
}

export interface NewPost {
  slug: string;
  title: string;
  category: string;
  summary: string;
  banner_url: string | null;
  author: string;
  read_time: string;
  seo_keywords: string | null;
  meta_description: string | null;
  sections: string;
}

/** Puts a post on the website, and drops the draft it came from in the same step. */
export async function insertPost(actor: Actor, p: NewPost, draftId?: number): Promise<{ id: number; slug: string }> {
  return tx(async (db) => {
    const set = assignments({ ...p, views: 0, created_at: now() });
    const { insertId } = await db.exec(`INSERT INTO blogs SET ${set.sql}`, set.params);
    if (draftId) await db.exec('DELETE FROM blog_drafts WHERE id = ?', [draftId]);
    await record(db, actor, { kind: 'published', target_type: 'post', target_id: String(insertId), summary: `Published the article ${p.title}` });
    return { id: insertId, slug: p.slug };
  });
}

/** Publishes what is in the editor. */
export async function publishPost(actor: Actor, input: Fields, draftId?: number): Promise<{ id: number; slug: string }> {
  must(actor, 'publish');
  const v = readPost(input);
  input.done();
  const draft = draftId ? await getDraft(draftId) : null;
  let slug = draft?.slug || slugify(v.title!) || `post-${Date.now()}`;
  if (await one('SELECT id FROM blogs WHERE slug = ?', [slug])) slug = `${slug}-${randomInt(100, 1000)}`;
  const row: NewPost = {
    slug, title: v.title!, category: v.category!, summary: v.summary!, banner_url: v.banner_url ?? null, author: v.author!, read_time: v.read_time!,
    seo_keywords: v.seo_keywords ?? null, meta_description: v.meta_description ?? null, sections: v.sections!,
  };
  return insertPost(actor, row, draft?.id);
}

const WORDS: Record<string, string> = {
  title: 'title', category: 'category', summary: 'summary', banner_url: 'banner', author: 'author', read_time: 'read time', seo_keywords: 'search words',
  meta_description: 'Google description', sections: 'text',
};

export async function updatePost(actor: Actor, id: number, input: Fields): Promise<void> {
  must(actor, 'publish');
  const v = readPost(input);
  input.done();
  await patchPost(actor, id, {
    ...v, title: v.title ?? undefined, category: v.category ?? undefined, summary: v.summary ?? undefined, author: v.author ?? undefined,
    read_time: v.read_time ?? undefined,
  });
}

/** Changes the given columns of a post. Used by the editor and the writer's key. */
export async function patchPost(actor: Actor, id: number, patch: Record<string, Param | undefined>): Promise<boolean> {
  const before = await getPost(id);
  if (!before) throw new PanelError('That article was not found', 404);
  const diff = changed(before, patch);
  if (!diff.length) return false;
  await tx(async (db) => {
    const set = assignments(Object.fromEntries(diff.map((d) => [d.field, d.to])));
    await db.exec(`UPDATE blogs SET ${set.sql} WHERE id = ?`, [...set.params, id]);
    await record(db, actor, {
      kind: 'edited', target_type: 'post', target_id: String(id),
      summary: `Changed the ${listWords(diff.map((d) => WORDS[d.field] ?? d.field))} of ${before.title}`.slice(0, 500),
    });
  });
  return true;
}

/** Takes an article off the website. The text is kept as a draft, so it can go back. */
export async function unpublishPost(actor: Actor, id: number): Promise<void> {
  must(actor, 'publish');
  const p = await getPost(id);
  if (!p) throw new PanelError('That article was not found', 404);
  await tx(async (db) => {
    await insertDraftRow(db, { ...pick(p), source: 'manual' });
    await db.exec('DELETE FROM blogs WHERE id = ?', [id]);
    await record(db, actor, { kind: 'removed', target_type: 'post', target_id: String(id), summary: `Took ${p.title} off the website and kept it as a draft` });
  });
}

/** The writer's key has always been able to delete a post outright. */
export async function deletePost(actor: Actor, id: number): Promise<void> {
  const p = await getPost(id);
  await tx(async (db) => {
    await db.exec('DELETE FROM blogs WHERE id = ?', [id]);
    if (p) await record(db, actor, { kind: 'removed', target_type: 'post', target_id: String(id), summary: `Deleted the article ${p.title}` });
  });
}

function pick(p: NewPost): NewPost {
  return {
    slug: p.slug, title: p.title, category: p.category, summary: p.summary, banner_url: p.banner_url, author: p.author, read_time: p.read_time,
    seo_keywords: p.seo_keywords, meta_description: p.meta_description, sections: p.sections,
  };
}

async function insertDraftRow(db: { exec(sql: string, params?: Param[]): Promise<{ insertId: number }> }, d: NewPost & { source: string }): Promise<number> {
  const set = assignments({ ...pick(d), source: d.source, created_at: now() });
  return (await db.exec(`INSERT INTO blog_drafts SET ${set.sql}`, set.params)).insertId;
}

export async function insertDraft(actor: Actor, d: NewPost & { source: string }): Promise<number> {
  return tx(async (db) => {
    const id = await insertDraftRow(db, d);
    await record(db, actor, { kind: 'added', target_type: 'post', target_id: `draft-${id}`, summary: `Saved a draft: ${d.title}` });
    return id;
  });
}

/** Saves what is in the editor without publishing it. */
export async function saveDraft(actor: Actor, input: Fields, draftId?: number): Promise<number> {
  const v = readPost(input);
  input.done();
  const row: NewPost = {
    slug: slugify(v.title!) || `post-${Date.now()}`, title: v.title!, category: v.category!, summary: v.summary!, banner_url: v.banner_url ?? null,
    author: v.author!, read_time: v.read_time!, seo_keywords: v.seo_keywords ?? null, meta_description: v.meta_description ?? null, sections: v.sections!,
  };
  const old = draftId ? await getDraft(draftId) : null;
  if (!old) return insertDraft(actor, { ...row, source: 'manual' });
  await tx(async (db) => {
    const set = assignments({ ...row, slug: old.slug });
    await db.exec(`UPDATE blog_drafts SET ${set.sql} WHERE id = ?`, [...set.params, old.id]);
    await record(db, actor, { kind: 'edited', target_type: 'post', target_id: `draft-${old.id}`, summary: `Changed the draft ${v.title}` });
  });
  return old.id;
}

export async function discardDraft(actor: Actor, id: number): Promise<void> {
  must(actor, 'publish');
  const d = await getDraft(id);
  if (!d) return;
  await tx(async (db) => {
    await db.exec('DELETE FROM blog_drafts WHERE id = ?', [id]);
    await record(db, actor, { kind: 'removed', target_type: 'post', target_id: `draft-${id}`, summary: `Discarded the draft ${d.title}` });
  });
}

/** Moves a draft to the website as it is, in one step. */
export async function publishDraft(actor: Actor, id: number): Promise<{ slug: string }> {
  must(actor, 'publish');
  return tx(async (db) => {
    const [d] = await db.query<Draft>(`SELECT ${DRAFT} FROM blog_drafts WHERE id = ? FOR UPDATE`, [id]);
    if (!d) throw new PanelError('That draft was not found. It may already be published', 404);
    const taken = await db.query('SELECT id FROM blogs WHERE slug = ? LIMIT 1', [d.slug]);
    const slug = taken.length ? `${d.slug}-${randomInt(100, 1000)}` : d.slug;
    const set = assignments({ ...pick(d), slug, views: 0, created_at: now() });
    const { insertId } = await db.exec(`INSERT INTO blogs SET ${set.sql}`, set.params);
    await db.exec('DELETE FROM blog_drafts WHERE id = ?', [id]);
    await record(db, actor, { kind: 'published', target_type: 'post', target_id: String(insertId), summary: `Published the article ${d.title}` });
    return { slug };
  });
}

export interface BlogStats {
  total: number;
  /** Views per day, only what was really recorded. */
  days: { day: string; n: number }[];
  devices: { name: string; n: number }[];
  countries: { name: string; n: number }[];
  sources: { name: string; n: number }[];
}

export async function blogStats(from: string): Promise<BlogStats> {
  const group = (sql: string) => query<{ name: string | null; n: number }>(sql, [from]);
  const [total, days, devices, countries, sources] = await Promise.all([
    one<{ n: number | null }>('SELECT SUM(views) n FROM blogs'),
    group('SELECT LEFT(timestamp, 10) name, COUNT(*) n FROM blog_analytics WHERE timestamp >= ? GROUP BY LEFT(timestamp, 10) ORDER BY name'),
    group('SELECT device name, COUNT(*) n FROM blog_analytics WHERE timestamp >= ? GROUP BY device ORDER BY n DESC LIMIT 6'),
    group('SELECT country name, COUNT(*) n FROM blog_analytics WHERE timestamp >= ? GROUP BY country ORDER BY n DESC LIMIT 8'),
    group(
      `SELECT CASE WHEN referer IS NULL OR referer = '' THEN 'Typed in or unknown' WHEN referer LIKE '%google.%' THEN 'Google'
         WHEN referer LIKE '%bing.%' THEN 'Bing' WHEN referer LIKE '%linkedin.%' OR referer LIKE '%lnkd.in%' THEN 'LinkedIn'
         WHEN referer LIKE '%instagram.%' THEN 'Instagram' WHEN referer LIKE '%facebook.%' OR referer LIKE '%fb.%' THEN 'Facebook'
         WHEN referer LIKE '%webfarmtech.com%' THEN 'Our own site' ELSE 'Other sites' END name, COUNT(*) n
       FROM blog_analytics WHERE timestamp >= ? GROUP BY 1 ORDER BY n DESC`,
    ),
  ]);
  const named = (rows: { name: string | null; n: number }[]) => rows.map((r) => ({ name: r.name?.trim() || 'Not recorded', n: Number(r.n) }));
  return {
    total: Number(total?.n ?? 0),
    days: days.map((d) => ({ day: d.name ?? '', n: Number(d.n) })),
    devices: named(devices),
    countries: named(countries),
    sources: named(sources),
  };
}

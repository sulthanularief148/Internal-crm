import { NextResponse } from 'next/server';
import { requireAuth, unauthorizedResponse } from '@/lib/auth';
import { hasValidBlogApiKey } from '@/lib/apiKey';
import { isRateLimited, clientKeyFromRequest } from '@/lib/rateLimit';
import { fetchBlogDrafts, insertBlogDraft, deleteBlogDraftById } from '@/lib/db';

const CATEGORIES = ['engineering', 'ai', 'ops'];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 200);
}

function str(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  return v.length > 0 && v.length <= max ? v : null;
}

function optionalHttpsUrl(value: unknown): string | null | false {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || value.length > 255) return false;
  try {
    return new URL(value).protocol === 'https:' ? value : false;
  } catch {
    return false;
  }
}

// GET: list drafts waiting for review (admin session only)
export async function GET(req: Request) {
  if (!(await requireAuth(req))) return unauthorizedResponse();
  try {
    return NextResponse.json({ drafts: await fetchBlogDrafts() });
  } catch (err) {
    console.error('GET /api/blogs/drafts error:', err);
    return NextResponse.json({ message: 'Error loading drafts.' }, { status: 500 });
  }
}

// POST: create a draft. Accepts an admin session or the x-api-key header.
// A draft never appears on the public site until it is published in the admin.
export async function POST(req: Request) {
  const session = await requireAuth(req);
  const viaApiKey = !session && hasValidBlogApiKey(req);
  if (!session && !viaApiKey) return unauthorizedResponse();
  if (viaApiKey && isRateLimited(clientKeyFromRequest(req, 'blog-drafts'))) {
    return NextResponse.json({ message: 'Too many drafts, try again later.' }, { status: 429 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Body must be JSON.' }, { status: 400 });
  }

  const title = str(body.title, 255);
  const summary = str(body.summary, 2000);
  const category = typeof body.category === 'string' ? body.category.toLowerCase() : '';
  const author = str(body.author ?? 'WebFarm Technovate', 100);
  const readTime = str(body.read_time ?? '5 min read', 20);
  const bannerUrl = optionalHttpsUrl(body.banner_url);
  const sections = body.sections;

  const errors: string[] = [];
  if (!title) errors.push('title (1-255 chars)');
  if (!summary) errors.push('summary (1-2000 chars)');
  if (!CATEGORIES.includes(category)) errors.push(`category (one of ${CATEGORIES.join(', ')})`);
  if (!author) errors.push('author');
  if (!readTime) errors.push('read_time');
  if (bannerUrl === false) errors.push('banner_url (https URL)');
  const validSections =
    Array.isArray(sections) &&
    sections.length > 0 &&
    sections.length <= 30 &&
    sections.every(
      (s: any) =>
        s && typeof s.text === 'string' && s.text.trim().length > 0 &&
        (s.subtitle === undefined || typeof s.subtitle === 'string') &&
        (s.image_url === undefined || s.image_url === '' || optionalHttpsUrl(s.image_url))
    );
  if (!validSections) errors.push('sections (1-30 items of { subtitle, text, image_url })');
  if (errors.length > 0) {
    return NextResponse.json({ message: `Invalid or missing: ${errors.join('; ')}` }, { status: 400 });
  }

  const slug = slugify(typeof body.slug === 'string' && body.slug ? body.slug : title!) || `post-${Date.now()}`;
  const cleanSections = sections.map((s: any) => ({
    subtitle: (s.subtitle || '').trim(),
    text: s.text.trim(),
    image_url: s.image_url || '',
  }));

  try {
    const { id } = await insertBlogDraft({
      slug,
      title: title!,
      category,
      summary: summary!,
      banner_url: bannerUrl || null,
      author: author!,
      read_time: readTime!,
      seo_keywords: typeof body.seo_keywords === 'string' ? body.seo_keywords.slice(0, 1000) : null,
      meta_description: typeof body.meta_description === 'string' ? body.meta_description.slice(0, 500) : null,
      sections: JSON.stringify(cleanSections),
      source: viaApiKey ? 'automation' : 'manual',
    });
    return NextResponse.json({ success: true, id, slug, status: 'draft' }, { status: 201 });
  } catch (err) {
    console.error('POST /api/blogs/drafts error:', err);
    return NextResponse.json({ message: 'Error saving draft.' }, { status: 500 });
  }
}

// DELETE: discard a draft (admin session only)
export async function DELETE(req: Request) {
  if (!(await requireAuth(req))) return unauthorizedResponse();
  const id = parseInt(new URL(req.url).searchParams.get('id') || '', 10);
  if (!id) return NextResponse.json({ message: 'Missing draft id.' }, { status: 400 });
  try {
    await deleteBlogDraftById(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/blogs/drafts error:', err);
    return NextResponse.json({ message: 'Error deleting draft.' }, { status: 500 });
  }
}

import { BLOG_CATEGORIES } from '@/lib/enquiries';
import { PanelError } from '@/lib/fields';
import { insertDraft, slugify } from '@/server/blogs';
import { asWriter, jsonBody, WRITER } from '@/server/visitors';

const text = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null);

/** An empty picture is fine. A wrong address is not. */
function picture(v: unknown): string | null | false {
  if (v === undefined || v === null || v === '') return null;
  return typeof v === 'string' && v.length <= 255 && URL.canParse(v) && new URL(v).protocol === 'https:' ? v : false;
}

interface Part {
  subtitle?: unknown;
  text?: unknown;
  image_url?: unknown;
}

const goodPart = (p: Part) =>
  !!p && typeof p.text === 'string' && !!p.text.trim() && (p.subtitle === undefined || typeof p.subtitle === 'string') && picture(p.image_url) !== false;

/** Saves an article for review. It shows on the website only once someone publishes it. */
export const POST = (req: Request) =>
  asWriter(req, 'drafts', 'Error saving draft.', async () => {
    const d = await jsonBody(req);
    const title = text(d.title, 255);
    const summary = text(d.summary, 2000);
    const category = typeof d.category === 'string' ? d.category.toLowerCase() : '';
    const author = text(d.author ?? 'WebFarm Technovate', 100);
    const read_time = text(d.read_time ?? '5 min read', 20);
    const banner_url = picture(d.banner_url);
    const parts = Array.isArray(d.sections) ? (d.sections as Part[]) : [];
    const wrong = [
      !title && 'title (1-255 chars)',
      !summary && 'summary (1-2000 chars)',
      !(BLOG_CATEGORIES as readonly string[]).includes(category) && `category (one of ${BLOG_CATEGORIES.join(', ')})`,
      !author && 'author',
      !read_time && 'read_time',
      banner_url === false && 'banner_url (https URL)',
      (!parts.length || parts.length > 30 || !parts.every(goodPart)) && 'sections (1-30 items of { subtitle, text, image_url })',
    ].filter(Boolean);
    if (wrong.length) throw new PanelError(`Invalid or missing: ${wrong.join('; ')}`);

    const slug = slugify(typeof d.slug === 'string' && d.slug ? d.slug : title!) || `post-${Date.now()}`;
    const id = await insertDraft(WRITER, {
      slug, title: title!, category, summary: summary!, banner_url: banner_url || null, author: author!, read_time: read_time!,
      seo_keywords: typeof d.seo_keywords === 'string' ? d.seo_keywords.slice(0, 1000) : null,
      meta_description: typeof d.meta_description === 'string' ? d.meta_description.slice(0, 500) : null,
      sections: JSON.stringify(parts.map((p) => ({ subtitle: String(p.subtitle ?? '').trim(), text: String(p.text).trim(), image_url: p.image_url || '' }))),
      source: 'automation',
    });
    return { status: 201, body: { success: true, id, slug, status: 'draft' } };
  });

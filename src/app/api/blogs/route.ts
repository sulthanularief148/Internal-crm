import { PanelError } from '@/lib/fields';
import { randomInt } from 'node:crypto';
import type { Param } from '@/server/db';
import { deletePost, insertPost, listFullPosts, patchPost, slugify } from '@/server/blogs';
import { asWriter, jsonBody, said, WRITER } from '@/server/visitors';

/**
 * Published articles, for the automatic blog writer and its key (BLOG_API_KEY).
 * People write and publish in the panel instead. See docs/blog-automation.md.
 */

const sectionsOf = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v));

export const GET = (req: Request) => asWriter(req, 'list', 'Error retrieving insights list.', async () => ({ body: { blogs: await listFullPosts() } }));

export const POST = (req: Request) =>
  asWriter(req, 'publish', 'Error publishing blog post.', async () => {
    const d = await jsonBody(req);
    const [title, category, summary, author, read_time] = ['title', 'category', 'summary', 'author', 'read_time'].map((k) => said(d[k]));
    if (!title || !category || !summary || !author || !read_time || !d.sections) throw new PanelError('Missing required blog fields.');
    const slug = `${slugify(title)}-${randomInt(1000)}`;
    await insertPost(WRITER, {
      slug, title: title.slice(0, 255), category: category.slice(0, 50), summary, banner_url: said(d.banner_url).slice(0, 255) || null, author: author.slice(0, 100), read_time: read_time.slice(0, 20),
      seo_keywords: said(d.seo_keywords) || null, meta_description: said(d.meta_description) || null, sections: sectionsOf(d.sections),
    });
    return { status: 201, body: { message: 'Blog post created successfully.', success: true, slug, db: 'MySQL' } };
  }, 'Too many posts, try again later.');

const EDITABLE = ['title', 'category', 'summary', 'banner_url', 'author', 'read_time', 'seo_keywords', 'meta_description'] as const;

export const PATCH = (req: Request) =>
  asWriter(req, 'patch', 'Error modifying blog post.', async () => {
    const d = await jsonBody(req);
    const id = Number.parseInt(said(d.id), 10);
    if (!id) throw new PanelError('Blog ID is required for updates.');
    const patch: Record<string, Param | undefined> = {};
    for (const k of EDITABLE) if (d[k] !== undefined) patch[k] = said(d[k]) || null;
    for (const k of ['title', 'category', 'summary', 'author', 'read_time']) if (patch[k] === null) throw new PanelError(`${k} cannot be empty.`);
    if (d.sections !== undefined) patch.sections = sectionsOf(d.sections);
    await patchPost(WRITER, id, patch).catch((err: unknown) => {
      if (err instanceof PanelError && err.status === 404) throw new PanelError('Blog post not found.', 404);
      throw err;
    });
    return { body: { message: 'Blog updated successfully.', success: true, db: 'MySQL' } };
  });

export const DELETE = (req: Request) =>
  asWriter(req, 'delete', 'Error removing blog post.', async () => {
    const id = Number.parseInt(new URL(req.url).searchParams.get('id') ?? '', 10);
    if (!id) throw new PanelError('Missing blog identifier.');
    await deletePost(WRITER, id);
    return { body: { message: 'Blog post deleted successfully.', success: true } };
  });

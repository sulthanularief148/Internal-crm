import { timingSafeEqual } from 'crypto';

/**
 * Checks the `x-api-key` header against the BLOG_API_KEY env var.
 *
 * The key is for automated blog writing: it can create drafts, publish, edit
 * and delete posts, and list published posts, but never touch leads and subscribers. It is disabled unless BLOG_API_KEY is set to a
 * value of at least 32 characters.
 */
export function hasValidBlogApiKey(req: Request): boolean {
  const expected = process.env.BLOG_API_KEY;
  if (!expected || expected.length < 32) return false;

  const provided = req.headers.get('x-api-key');
  if (!provided) return false;

  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

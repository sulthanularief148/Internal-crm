import { readBytes } from '@/server/files';
import { currentUser } from '@/server/session';

/** A receipt or document, only for people who are signed in. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser())) return new Response('Sign in to see this file', { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const { id } = await params;
  const url = new URL(req.url);
  const want = url.searchParams.get('v');
  const tag = `"${id}-${want ?? 'full'}"`;
  // A stored file never changes, so a browser may keep its copy.
  const headers: Record<string, string> = { 'Cache-Control': 'private, max-age=31536000, immutable', ETag: tag, 'X-Content-Type-Options': 'nosniff' };
  if (req.headers.get('if-none-match') === tag) return new Response(null, { status: 304, headers });
  const file = await readBytes(id, want === 'thumb' || want === 'view' ? want : 'full');
  if (!file) return new Response('That file was not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const shows = file.mime.startsWith('image/') || file.mime === 'application/pdf';
  const how = shows && !url.searchParams.has('save') ? 'inline' : 'attachment';
  const plain = file.name.replace(/[^\x20-\x7e]|["\\]/g, '_');
  return new Response(new Uint8Array(file.data), {
    headers: { ...headers, 'Content-Type': file.mime, 'Content-Length': String(file.data.length), 'Content-Disposition': `${how}; filename="${plain}"; filename*=UTF-8''${encodeURIComponent(file.name)}` },
  });
}

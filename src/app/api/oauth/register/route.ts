import { readBody } from '@/server/api';
import { isClaudeCallback, REGISTERED } from '@/server/oauth';

/** For Claude apps that register first. Nothing is stored: only Claude's own addresses are accepted. */
export async function POST(req: Request) {
  let uris: unknown;
  try {
    uris = (JSON.parse((await readBody(req, 16 * 1024)).toString('utf8')) as { redirect_uris?: unknown }).redirect_uris;
  } catch {
    uris = null;
  }
  const ok = Array.isArray(uris) && uris.length > 0 && uris.length <= 5 && uris.every((u) => typeof u === 'string' && (isClaudeCallback(u) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?\/callback$/.test(u)));
  if (!ok) return Response.json({ error: 'invalid_redirect_uri', error_description: 'Only Claude can connect to this panel' }, { status: 400 });
  return Response.json(
    { client_id: REGISTERED, client_name: 'Claude', redirect_uris: uris, grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  );
}

import { readBody } from '@/server/api';
import { exchangeCode, OAuthError, refreshPasses } from '@/server/oauth';

const HEADERS = { 'Cache-Control': 'no-store', Pragma: 'no-cache' };

export async function POST(req: Request) {
  try {
    const raw = (await readBody(req, 32 * 1024)).toString('utf8');
    const p = Object.fromEntries(new URLSearchParams(raw));
    if (p.grant_type === 'authorization_code') return Response.json(await exchangeCode(p), { headers: HEADERS });
    if (p.grant_type === 'refresh_token') return Response.json(await refreshPasses(p), { headers: HEADERS });
    throw new OAuthError('unsupported_grant_type', 'Use authorization_code or refresh_token');
  } catch (err) {
    if (err instanceof OAuthError) return Response.json({ error: err.code, error_description: err.message }, { status: err.code === 'invalid_client' ? 401 : 400, headers: HEADERS });
    console.error('Token request failed:', err);
    return Response.json({ error: 'server_error' }, { status: 500, headers: HEADERS });
  }
}

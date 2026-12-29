import { baseUrl, mcpUrl } from '@/server/api';

/** Tells Claude where to sign in for this panel. */
export async function GET(req: Request) {
  const base = baseUrl(req);
  return Response.json({ resource: mcpUrl(base), resource_name: 'WebFarm panel', authorization_servers: [base], bearer_methods_supported: ['header'] }, { headers: { 'Cache-Control': 'public, max-age=300' } });
}

import { query } from '@/server/db';

export const dynamic = 'force-dynamic';

/** Says whether the panel can reach its database, and how quickly. */
export async function GET() {
  const start = performance.now();
  try {
    await query('SELECT 1 ok');
    const first = performance.now();
    await query('SELECT 1 ok');
    return Response.json({ ok: true, connect_ms: Math.round(first - start), db_ms: Math.round(performance.now() - first), region: process.env.VERCEL_REGION ?? 'local' });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}

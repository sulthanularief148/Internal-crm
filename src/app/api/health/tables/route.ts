import { query } from '@/server/db';

export const dynamic = 'force-dynamic';

/** A look at the two tables the website writes to by itself: their columns only, never what is in them. */
export async function GET(): Promise<Response> {
  // Only on a private preview, never on the live address.
  if (process.env.VERCEL_ENV === 'production') return new Response(null, { status: 404 });
  const [server, columns, counts] = await Promise.all([
    query('SELECT VERSION() version, @@sql_mode sql_mode'),
    query(
      `SELECT table_name t, column_name c, column_type ty, is_nullable n, column_default d, extra x
       FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name IN ('leads', 'subscribers') ORDER BY table_name, ordinal_position`,
    ),
    query(
      `SELECT (SELECT COUNT(*) FROM leads) enquiries, (SELECT COUNT(*) FROM leads WHERE lead_id = '' OR lead_id IS NULL) enquiries_without_number,
         (SELECT COUNT(*) FROM subscribers) subscribers, (SELECT COUNT(*) FROM wf_users) logins, (SELECT COUNT(*) FROM wf_leads) companies`,
    ),
  ]);
  return Response.json({ server, counts, columns });
}

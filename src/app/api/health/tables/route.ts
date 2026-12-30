import { query } from '@/server/db';
import { allEnquiries, enquiryCounts, listEnquiries } from '@/server/enquiries';
import { listSubscribers, subscriberCounts } from '@/server/subscribers';

export const dynamic = 'force-dynamic';

const TABLES = `('leads', 'subscribers', 'blogs', 'blog_drafts', 'blog_analytics', 'wf_leads')`;

/** A look at the tables the panel shares with the website: their shape only, never what is in them. */
export async function GET(): Promise<Response> {
  // Only on a private preview, never on the live address.
  if (process.env.VERCEL_ENV === 'production') return new Response(null, { status: 404 });
  const works = async (name: string, run: () => Promise<unknown>) => run().then(() => `${name} ok`, (e: Error) => `${name}: ${e.message.slice(0, 200)}`);
  const [server, columns, indexes, tables, dates, services] = await Promise.all([
    query('SELECT @@session.time_zone zone, @@system_time_zone system_zone, TIMESTAMPDIFF(MINUTE, UTC_TIMESTAMP(), NOW()) minutes_from_utc, @@max_allowed_packet packet, @@collation_connection coll'),
    query(
      `SELECT table_name t, GROUP_CONCAT(CONCAT_WS(' ', column_name, column_type, IF(is_nullable = 'NO', 'must', NULL), CONCAT('=', column_default)) ORDER BY ordinal_position SEPARATOR '; ') c
       FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name IN ('blogs', 'blog_drafts', 'blog_analytics') GROUP BY table_name`,
    ),
    query(`SELECT table_name t, index_name i, non_unique u, GROUP_CONCAT(column_name ORDER BY seq_in_index) c FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name IN ${TABLES} GROUP BY table_name, index_name, non_unique`),
    query(`SELECT table_name t, table_collation c, engine e, auto_increment a FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ${TABLES}`),
    query(`SELECT 'enquiry' k, CAST(created_at AS CHAR) at, IF(document_url IS NULL, 0, 1) files FROM leads UNION ALL SELECT 'subscriber', CAST(created_at AS CHAR), 0 FROM subscribers`),
    Promise.all([
      works('enquiries', () => listEnquiries()), works('all enquiries', () => allEnquiries()), works('enquiry counts', () => enquiryCounts()),
      works('subscribers', () => listSubscribers()), works('subscriber counts', () => subscriberCounts()),
    ]),
  ]);
  return Response.json({ server, tables, indexes, columns, dates, services });
}

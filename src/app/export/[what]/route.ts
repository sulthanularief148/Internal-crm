import { PanelError } from '@/lib/fields';
import { todayIn } from '@/lib/dates';
import { backup, companiesCsv, enquiriesCsv, moneyCsv, subscribersCsv } from '@/server/backup';
import { currentUser } from '@/server/session';
import { actorOf } from '@/server/users';

const CSV: Record<string, () => Promise<string>> = { money: moneyCsv, companies: companiesCsv, enquiries: enquiriesCsv, subscribers: subscribersCsv };

/** Downloads one list for Excel, or a copy of everything for the owner. */
export async function GET(_req: Request, { params }: { params: Promise<{ what: string }> }) {
  const user = await currentUser();
  if (!user) return new Response('Sign in first', { status: 401 });
  const { what } = await params;
  const name = `webfarm-${what}-${todayIn()}`;
  const send = (body: string, type: string, ending: string) =>
    new Response(body, { headers: { 'Content-Type': `${type}; charset=utf-8`, 'Content-Disposition': `attachment; filename="${name}.${ending}"`, 'Cache-Control': 'private, no-store' } });
  try {
    if (what === 'backup') return send(JSON.stringify(await backup(actorOf(user)), null, 1), 'application/json', 'json');
    if (Object.hasOwn(CSV, what)) return send(await CSV[what](), 'text/csv', 'csv');
  } catch (err) {
    if (err instanceof PanelError) return new Response(err.message, { status: err.status });
    throw err;
  }
  return new Response('Nothing to download here', { status: 404 });
}

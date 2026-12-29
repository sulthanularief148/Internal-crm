import { search } from '@/server/search';
import { currentUser } from '@/server/session';

export async function GET(req: Request) {
  if (!(await currentUser())) return Response.json({ message: 'Signed out' }, { status: 401 });
  const q = (new URL(req.url).searchParams.get('q') ?? '').slice(0, 80);
  return Response.json({ hits: await search(q, 10) }, { headers: { 'Cache-Control': 'private, no-store' } });
}

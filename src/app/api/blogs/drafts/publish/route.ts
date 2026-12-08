import { NextResponse } from 'next/server';
import { requireAuth, unauthorizedResponse } from '@/lib/auth';
import { publishBlogDraft } from '@/lib/db';

// POST { id }: publish a draft to the live blog. Admin session only; the
// automation API key can never publish.
export async function POST(req: Request) {
  if (!(await requireAuth(req))) return unauthorizedResponse();
  let id = 0;
  try {
    id = parseInt(String((await req.json()).id), 10);
  } catch {
    /* handled below */
  }
  if (!id) return NextResponse.json({ message: 'Missing draft id.' }, { status: 400 });

  try {
    const result = await publishBlogDraft(id);
    if (!result) return NextResponse.json({ message: 'Draft not found.' }, { status: 404 });
    return NextResponse.json({ success: true, slug: result.slug });
  } catch (err) {
    console.error('POST /api/blogs/drafts/publish error:', err);
    return NextResponse.json({ message: 'Error publishing draft.' }, { status: 500 });
  }
}

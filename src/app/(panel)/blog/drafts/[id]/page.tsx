import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ArticleView, type ArticleValues } from '@/components/blog/article';
import { Editor } from '@/components/blog/editor';
import { DiscardDraft } from '@/components/blog/tools';
import { Empty, Page } from '@/components/shell/page';
import { agoLabel } from '@/lib/dates';
import { can } from '@/server/actor';
import { getDraft, parseSections } from '@/server/blogs';
import { withUser } from '@/server/session';

type Props = { params: Promise<{ id: string }> };
const load = cache(async (id: string) => (/^\d{1,9}$/.test(id) ? getDraft(Number(id)) : null));
const back = <Link href="/blog" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-on-frame"><ArrowLeft className="h-4 w-4" /> Blog</Link>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [, d] = await withUser(() => load(id));
  return { title: d?.title ?? 'Draft' };
}

export default async function DraftPage({ params }: Props) {
  const { id } = await params;
  const [user, d] = await withUser(() => load(id));
  if (!d) {
    return <Page before={back} title="This draft is not here any more."><Empty title="It was published or discarded" action={<Link href="/blog" className="btn">Open Blog</Link>} /></Page>;
  }
  const mayPublish = can(user, 'publish');
  const article: ArticleValues = {
    title: d.title, category: d.category, summary: d.summary, banner_url: d.banner_url ?? '', author: d.author, read_time: d.read_time, seo_keywords: d.seo_keywords ?? '',
    meta_description: d.meta_description ?? '', sections: parseSections(d.sections),
  };
  return (
    <Page before={back} title={d.title} band={<p className="-mt-3 text-on-frame-2">Draft, {d.source === 'manual' ? 'saved by hand' : 'written by Claude'} {agoLabel(d.created_at)}. It is not on the website yet.</p>}>
      {can(user, 'change') ? <Editor key={d.id} draft={d.id} mayPublish={mayPublish} start={article} /> : <ArticleView article={article} />}
      {mayPublish && <div className="mt-10"><DiscardDraft id={d.id} title={d.title} away /></div>}
    </Page>
  );
}

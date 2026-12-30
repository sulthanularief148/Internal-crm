import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Editor } from '@/components/blog/editor';
import { TakeOffline } from '@/components/blog/tools';
import { Page } from '@/components/shell/page';
import { ARTICLE_SITE } from '@/lib/article';
import { dayLabel, TIME_ZONE, todayIn } from '@/lib/dates';
import { can } from '@/server/actor';
import { getPost, parseSections } from '@/server/blogs';
import { withUser } from '@/server/session';
import { actorOf } from '@/server/users';

type Props = { params: Promise<{ id: string }> };
const load = cache(async (id: string) => (/^\d{1,9}$/.test(id) ? getPost(Number(id)) : null));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [, p] = await withUser(() => load(id));
  return { title: p?.title ?? 'Article' };
}

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;
  const [user, p] = await withUser(() => load(id));
  if (!p) notFound();
  const mayPublish = can(actorOf(user), 'publish');
  return (
    <Page
      before={<Link href="/blog" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-white"><ArrowLeft className="h-4 w-4" /> Blog</Link>}
      title={p.title} actions={<a href={`${ARTICLE_SITE}/${p.slug}`} target="_blank" rel="noopener" className="btn"><ExternalLink /> See it live</a>}
      band={<p className="-mt-3 text-on-ink-2">On the website since {dayLabel(todayIn(TIME_ZONE, new Date(p.created_at)), todayIn())}, read {p.views === 1 ? 'once' : `${p.views.toLocaleString('en-IN')} times`}</p>}
    >
      {mayPublish ? (
        <>
          <Editor
            key={p.id} post={p.id} mayPublish
            start={{
              title: p.title, category: p.category, summary: p.summary, banner_url: p.banner_url ?? '', author: p.author, read_time: p.read_time, seo_keywords: p.seo_keywords ?? '',
              meta_description: p.meta_description ?? '', sections: parseSections(p.sections),
            }}
          />
          <div className="mt-10"><TakeOffline id={p.id} title={p.title} /></div>
        </>
      ) : (
        <article className="max-w-[70ch] space-y-6">
          <p className="note">Only the owner can change an article that is on the website.</p>
          {parseSections(p.sections).map((s, i) => <section key={i}>{s.subtitle && <h2>{s.subtitle}</h2>}<p className="mt-1 whitespace-pre-line">{s.text}</p></section>)}
        </article>
      )}
    </Page>
  );
}

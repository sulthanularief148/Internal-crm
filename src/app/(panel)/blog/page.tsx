import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, Plus } from 'lucide-react';
import { DiscardDraft, PublishDraft } from '@/components/blog/tools';
import { BarList, DayBars } from '@/components/charts/simple';
import { AsTable } from '@/components/charts/frame';
import { Empty, Page, Part } from '@/components/shell/page';
import { ClearFilters, Filter, SearchBox } from '@/components/ui/filters';
import { first, shown, withQuery, type Query } from '@/lib/address';
import { ARTICLE_SITE } from '@/lib/article';
import { addDays, agoLabel, dayLabel, TIME_ZONE, todayIn } from '@/lib/dates';
import { BLOG_CATEGORIES, BLOG_CATEGORY_LABEL } from '@/lib/enquiries';
import { plural, sentence } from '@/lib/words';
import { can } from '@/server/actor';
import { blogStats, listDrafts, listPosts } from '@/server/blogs';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'Blog' };

const DAYS = 28;

export default async function BlogPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const today = todayIn();
  const from = addDays(today, 1 - DAYS);
  const [user, [posts, drafts, stats]] = await withUser(() => Promise.all([listPosts(), listDrafts(), blogStats(from)]));
  const [mayChange, mayPublish] = [can(user, 'change'), can(user, 'publish')];
  const reads = stats.days.reduce((n, d) => n + d.n, 0);
  const days = Array.from({ length: DAYS }, (_, i) => {
    const day = addDays(from, i);
    return { day, n: stats.days.find((d) => d.day === day)?.n ?? 0 };
  });
  const title = posts.length
    ? `${sentence(plural(posts.length, 'article'))} on the website${reads ? `, read ${reads === 1 ? 'once' : `${reads.toLocaleString('en-IN')} times`} in ${DAYS} days` : ''}.`
    : 'No articles on the website yet.';
  const words = first(q, 'q').trim().toLowerCase();
  const category = first(q, 'category');
  const most = first(q, 'sort') === 'reads';
  const limit = shown(q, 25, 1000);
  const found = posts.filter((p) => (!category || p.category === category) && p.title.toLowerCase().includes(words));
  if (most) found.sort((a, b) => b.views - a.views);
  const day = (at: string) => dayLabel(todayIn(TIME_ZONE, new Date(at)), today);

  return (
    <Page before="Blog" title={title} actions={<>{mayChange && <Link href="/blog/new" className="btn btn-main"><Plus /> New article</Link>}<a href={ARTICLE_SITE} target="_blank" rel="noopener" className="btn"><ExternalLink /> See it live</a></>}>
      <div className="space-y-12">
        {drafts.length > 0 && (
          <Part title={`${sentence(plural(drafts.length, 'draft'))} ${mayChange ? 'to check' : 'not published yet'}`}>
            <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {drafts.map((d) => (
                <li key={d.id} className="board flex flex-col gap-3 p-4 sm:p-5">
                  <div>
                    <h3><Link href={`/blog/drafts/${d.id}`} className="hover:underline hover:underline-offset-3">{d.title}</Link></h3>
                    <p className="mt-1 line-clamp-2 text-sm">{d.summary}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.8125rem] text-faint">{[BLOG_CATEGORY_LABEL[d.category] ?? d.category, d.source === 'manual' ? 'saved by hand' : 'written by Claude', agoLabel(d.created_at)].join(', ')}</span>
                    <span className="flex items-center gap-1">
                      <Link href={`/blog/drafts/${d.id}`} className="btn btn-sm">{mayChange ? 'Read and change' : 'Read'}</Link>
                      {mayPublish && <><PublishDraft id={d.id} title={d.title} /><DiscardDraft id={d.id} title={d.title} /></>}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </Part>
        )}

        {posts.length > 0 && (
          <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Part title={`Readers in the last ${DAYS} days`}>
              {reads ? (
                <>
                  <DayBars days={days} unit={['read', 'reads']} label={`Article reads per day, last ${DAYS} days`} />
                  <AsTable caption="Reads per day" head={['Day', 'Reads']} rows={days.filter((d) => d.n).map((d) => [dayLabel(d.day, today), d.n])} />
                </>
              ) : <p className="text-faint">No reads were recorded in this time. {stats.total ? `All articles together have ${stats.total.toLocaleString('en-IN')} reads since the start.` : ''}</p>}
            </Part>
            {reads > 0 && (
              <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-1">
                <Part title="Where they came from"><BarList items={stats.sources.map((s) => ({ name: s.name, value: s.n, label: s.n.toLocaleString('en-IN') }))} /></Part>
                {stats.countries.some((c) => c.name !== 'Not recorded' && c.name !== 'Unknown') && <Part title="Countries"><BarList items={stats.countries.slice(0, 5).map((s) => ({ name: s.name, value: s.n, label: s.n.toLocaleString('en-IN') }))} /></Part>}
              </div>
            )}
          </div>
        )}

        <Part title="Articles">
          {posts.length ? (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <SearchBox placeholder="Search a title" className="w-full sm:w-72" />
                <Filter name="category" label="Category" all="Every category" options={BLOG_CATEGORIES.map((c) => ({ value: c, label: BLOG_CATEGORY_LABEL[c] }))} />
                <Filter name="sort" label="Order" all="Newest first" options={[{ value: 'reads', label: 'Most read first' }]} />
                <ClearFilters names={['q', 'category', 'sort']} />
              </div>
              {found.length ? (
                <ul className="board rows">
                  {found.slice(0, limit).map((p) => (
                    <li key={p.id} className="relative flex items-center gap-3 py-3 pl-4 pr-2 hover:bg-[light-dark(#faf8ff,#272040)]">
                      <span className="min-w-0 flex-1">
                        <Link href={`/blog/${p.id}`} className="line-clamp-2 font-medium text-text after:absolute after:inset-0">{p.title}</Link>
                        <span className="mt-0.5 block text-[0.8125rem] text-faint">{[BLOG_CATEGORY_LABEL[p.category] ?? p.category, day(p.created_at), p.read_time].join(', ')}</span>
                      </span>
                      <span className="num flex-none text-right text-sm"><b className="block">{p.views.toLocaleString('en-IN')}</b><span className="text-[0.8125rem] text-faint">{p.views === 1 ? 'read' : 'reads'}</span></span>
                      <a href={`${ARTICLE_SITE}/${p.slug}`} target="_blank" rel="noopener" className="btn btn-quiet btn-icon btn-sm relative z-[1]" aria-label={`Open ${p.title} on the website`}><ExternalLink /></a>
                    </li>
                  ))}
                </ul>
              ) : <Empty title="No article matches that" action={<Link href="/blog" className="btn">Show all articles</Link>} />}
              {found.length > limit && <Link href={withQuery('/blog', q, { show: limit + 25 })} scroll={false} className="btn mt-4">Show more, {found.length - limit} left</Link>}
            </>
          ) : <Empty title="No articles yet" action={mayChange && <Link href="/blog/new" className="btn"><Plus /> New article</Link>}>An article goes live on webfarmtech.com/insights when it is published.</Empty>}
        </Part>
      </div>
    </Page>
  );
}

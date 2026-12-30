import type { Metadata } from 'next';
import Link from 'next/link';
import { History } from '@/components/history';
import { Empty, Page } from '@/components/shell/page';
import { ClearFilters, Filter, SearchBox } from '@/components/ui/filters';
import { first, withQuery, type Query } from '@/lib/address';
import { TIME_ZONE, todayIn } from '@/lib/dates';
import { plural, sentence } from '@/lib/words';
import { activityPeople, listActivity } from '@/server/activity';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'History' };

const TYPES = [
  ['lead', 'Companies'], ['task', 'Tasks'], ['entry', 'Money'], ['file', 'Receipts'], ['partner', 'Shares and capital'], ['decision', 'Partner questions'], ['project', 'Projects'], ['week', 'Weekly numbers'],
  ['enquiry', 'Enquiries'], ['post', 'Blog'], ['subscriber', 'Subscribers'], ['login', 'Logins'], ['setup', 'Settings'],
] as const;
const STEP = 80;

export default async function ActivityPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const before = Number(first(q, 'before')) || undefined;
  const [, [items, people]] = await withUser(() => Promise.all([listActivity({ q: first(q, 'q'), who: first(q, 'who'), type: first(q, 'type'), before, limit: STEP }), activityPeople()]));
  const today = todayIn();
  const now = items.filter((a) => todayIn(TIME_ZONE, new Date(a.at)) === today).length;
  const filtered = ['q', 'who', 'type'].some((k) => first(q, k));
  const title = !filtered && !before && now ? `${sentence(now >= STEP ? `more than ${STEP} changes` : plural(now, 'change'))} so far today.` : 'Everything that was changed, and by whom.';
  return (
    <Page before="History" title={title}>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <SearchBox placeholder="Search what happened" className="w-full sm:w-80" />
        <div className="no-bar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:px-0">
          <Filter name="who" label="Who" all="Everyone" options={[...people, { value: 'claude', label: 'Claude' }]} />
          <Filter name="type" label="What" all="Everything" options={TYPES.map(([value, label]) => ({ value, label }))} />
          <ClearFilters names={['q', 'who', 'type', 'before']} />
        </div>
      </div>
      {items.length ? (
        <div className="max-w-3xl">
          <History items={items} today={today} links written />
          <div className="mt-6 flex gap-2">
            {before && <Link href={withQuery('/activity', q, { before: null })} className="btn">Back to the newest</Link>}
            {items.length === STEP && <Link href={withQuery('/activity', q, { before: items[items.length - 1].id })} className="btn">Older changes</Link>}
          </div>
        </div>
      ) : <Empty title={filtered || before ? 'Nothing matches that' : 'Nothing has happened yet'} action={(filtered || before) && <Link href="/activity" className="btn">Show everything</Link>} />}
    </Page>
  );
}

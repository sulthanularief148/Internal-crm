import type { Metadata } from 'next';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { Empty, Page } from '@/components/shell/page';
import { CopyText, RemoveSubscriber } from '@/components/subscriber-tools';
import { ClearFilters, Filter, SearchBox } from '@/components/ui/filters';
import { first, shown, withQuery, type Query } from '@/lib/address';
import { dayLabel, TIME_ZONE, todayIn } from '@/lib/dates';
import { plural, sentence } from '@/lib/words';
import { can } from '@/server/actor';
import { withUser } from '@/server/session';
import { listSubscribers, subscriberCounts } from '@/server/subscribers';
import { actorOf } from '@/server/users';

export const metadata: Metadata = { title: 'Subscribers' };

export default async function SubscribersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const limit = shown(q, 50, 2000);
  const [user, [{ rows, total }, c, active]] = await withUser(() => Promise.all([listSubscribers({ q: first(q, 'q'), status: first(q, 'status'), limit }), subscriberCounts(), listSubscribers({ status: 'Active', limit: 10_000 })]));
  const today = todayIn();
  const all = c.active + c.pending;
  const title = !all && !total ? 'Nobody has signed up for the newsletter yet.' : `${sentence(plural(c.active, 'person gets', 'people get'))} the newsletter${c.pending ? `, and ${plural(c.pending, 'more has', 'more have')} not confirmed yet` : ''}.`;
  const mayRemove = can(actorOf(user), 'remove');
  return (
    <Page
      before="Newsletter subscribers" title={title}
      actions={all > 0 && <><a download href="/export/subscribers" className="btn"><Download /> Download for Excel</a>{active.rows.length > 0 && <CopyText label="Copy emails" text={active.rows.map((s) => s.email).join(', ')} done={`${sentence(plural(active.rows.length, 'confirmed email'))} copied`} />}</>}
    >
      {(all > 0 || total > 0 || first(q, 'q') || first(q, 'status')) && (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <SearchBox placeholder="Search a name or email" className="w-full sm:w-80" />
          <Filter name="status" label="Status" all="Everyone" options={[{ value: 'Active', label: 'Confirmed' }, { value: 'Pending', label: 'Not confirmed yet' }]} />
          <ClearFilters names={['q', 'status']} />
        </div>
      )}
      {rows.length ? (
        <>
          <ul className="board rows">
            {rows.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5 pl-4 pr-2">
                <span className="min-w-0 flex-1"><span className="block truncate font-medium text-text">{s.email}</span><span className="block truncate text-[0.8125rem] text-faint">{sentence([s.name, `joined ${dayLabel(todayIn(TIME_ZONE, new Date(s.created_at)), today)}`].filter(Boolean).join(', '))}</span></span>
                <span className={`chip flex-none ${s.status === 'Active' ? 'chip-good' : 'chip-warn'}`}>{s.status === 'Active' ? 'Confirmed' : s.status === 'Pending' ? 'Not confirmed' : s.status}</span>
                {mayRemove ? <RemoveSubscriber id={s.id} email={s.email} /> : <span className="w-2" />}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between gap-4 text-sm text-faint">
            <span>{rows.length} of {total}</span>
            {rows.length < total && <Link href={withQuery('/subscribers', q, { show: limit + 50 })} scroll={false} className="btn">Show more</Link>}
          </div>
        </>
      ) : all ? <Empty title="Nobody matches that" action={<Link href="/subscribers" className="btn">Show everyone</Link>} /> : <Empty title="People who sign up on the website show up here">They get an email with a link, and count as confirmed once they press it.</Empty>}
    </Page>
  );
}

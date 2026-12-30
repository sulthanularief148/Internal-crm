import type { Metadata } from 'next';
import Link from 'next/link';
import { Camera, Download } from 'lucide-react';
import { EntryList } from '@/components/money/entry-list';
import { MoneyTabs } from '@/components/money/tabs';
import { AddButton } from '@/components/shell/add-button';
import { Empty, Page } from '@/components/shell/page';
import { ClearFilters, Filter, SearchBox } from '@/components/ui/filters';
import { first, shown, withQuery, type Query } from '@/lib/address';
import { monthLabel, todayIn } from '@/lib/dates';
import { ENTRY_KINDS, KIND_LABEL } from '@/lib/ledger';
import { plural, sentence } from '@/lib/words';
import { listEntries, moneySummary } from '@/server/money';
import { listPartners } from '@/server/partners';
import { projectChoices } from '@/server/projects';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'All money entries' };

const PROOF = [{ value: 'needed', label: 'Proof needed' }, { value: 'missing', label: 'No proof at all' }, { value: 'complete', label: 'Proof complete' }];
const FILTERS = ['q', 'kind', 'category', 'partner', 'project', 'proof', 'month', 'cancelled'];

export default async function MoneyLogPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const limit = shown(q, 50, 1000);
  const cancelled = first(q, 'cancelled') === '1';
  const [, [{ rows, total }, m, partners, projects]] = await withUser(() =>
    Promise.all([
      listEntries({
        q: first(q, 'q'), kind: first(q, 'kind'), category: first(q, 'category'), partner: first(q, 'partner'), project: first(q, 'project'), proof: first(q, 'proof'),
        month: first(q, 'month'), cancelled, limit,
      }),
      moneySummary(), listPartners(), projectChoices(),
    ]),
  );
  const filtered = FILTERS.some((k) => first(q, k));
  return (
    <Page
      before="Money" title={cancelled ? `${sentence(plural(total, 'cancelled entry', 'cancelled entries'))}.` : filtered ? `${sentence(plural(total, 'entry', 'entries'))} found.` : `${sentence(plural(total, 'entry', 'entries'))} in the money book.`}
      actions={<><AddButton kind="bill" className="btn btn-main max-lg:hidden"><Camera /> Add a bill</AddButton><a download href="/export/money" className="btn"><Download /> Download for Excel</a></>}
    >
      <MoneyTabs here="/money/log" />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBox placeholder="Search bills, shops or amounts" className="w-full sm:w-80" />
        <div className="no-bar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
          <Filter name="kind" label="Kind" all="All kinds" options={ENTRY_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))} />
          <Filter name="partner" label="Who" all="Everyone" options={[...partners.map((p) => ({ value: p.id, label: p.name })), { value: 'bank', label: 'WebFarm bank' }]} />
          {m.categories.length > 0 && <Filter name="category" label="Category" all="All categories" options={m.categories.map((c) => c.name)} />}
          {projects.length > 0 && <Filter name="project" label="Project" all="All projects" options={projects.map((p) => ({ value: p.id, label: p.name }))} />}
          <Filter name="proof" label="Proof" all="Any proof" options={PROOF} />
          {m.months.length > 1 && <Filter name="month" label="Month" all="All months" options={[...m.months].reverse().map((x) => ({ value: x.month, label: monthLabel(x.month, true) }))} />}
          <ClearFilters names={FILTERS} />
        </div>
      </div>
      {rows.length ? (
        <>
          <EntryList entries={rows} partners={partners} today={todayIn()} months />
          <div className="mt-4 flex items-center justify-between gap-4 text-sm text-faint">
            <span>{rows.length} of {total}</span>
            {rows.length < total && <Link href={withQuery('/money/log', q, { show: limit + 50 })} scroll={false} className="btn">Show {Math.min(50, total - rows.length)} more</Link>}
          </div>
        </>
      ) : (
        <Empty title={filtered ? 'Nothing matches these filters' : 'No entries yet'} action={filtered ? <Link href="/money/log" className="btn">Show all entries</Link> : <AddButton kind="bill"><Camera /> Add a bill</AddButton>} />
      )}
      {!cancelled && <p className="mt-6"><Link href="/money/log?cancelled=1" className="link text-sm">Show cancelled entries</Link></p>}
    </Page>
  );
}

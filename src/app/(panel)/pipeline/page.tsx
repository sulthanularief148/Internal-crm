import type { Metadata } from 'next';
import Link from 'next/link';
import { Columns3, List, Plus } from 'lucide-react';
import { Field } from '@/components/pipeline/field';
import { LeadBoard } from '@/components/pipeline/lead-board';
import { LeadList } from '@/components/pipeline/lead-list';
import { AddButton } from '@/components/shell/add-button';
import { Empty, Page } from '@/components/shell/page';
import { ClearFilters, Filter, SearchBox } from '@/components/ui/filters';
import { first, shown, withQuery, type Query } from '@/lib/address';
import { todayIn } from '@/lib/dates';
import { isOpenStage } from '@/lib/sales';
import { count, plural, sentence } from '@/lib/words';
import { leadChoices, listLeads, pipelineMarks } from '@/server/leads';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'Pipeline' };

const DUE = [
  { value: 'today', label: 'To contact now' }, { value: 'late', label: 'Late' }, { value: 'week', label: 'Next 7 days' }, { value: 'none', label: 'No next step' },
];

export default async function PipelinePage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const board = first(q, 'view') === 'board';
  const limit = shown(q, 50);
  const stage = first(q, 'stage');
  const [, [marks, { rows, total }, choices]] = await withUser(() =>
    Promise.all([
      pipelineMarks(),
      listLeads({ q: first(q, 'q'), stage: board ? '' : stage, segment: first(q, 'segment'), owner: first(q, 'owner'), due: first(q, 'due'), limit: board ? 500 : limit }),
      leadChoices(),
    ]),
  );
  const today = todayIn();
  const open = marks.filter((m) => isOpenStage(m.stage));
  const late = open.filter((m) => m.next_date && m.next_date < today).length;
  const now = open.filter((m) => m.next_date === today).length;
  const here = (patch: Record<string, string | number | null>) => withQuery('/pipeline', q, patch);

  if (!marks.length) {
    return (
      <Page before="Pipeline" title="No companies yet.">
        <Empty title="Add the first company you want to win" action={<AddButton kind="lead"><Plus /> Add company</AddButton>}>
          Every company you talk to lives here, with its next step and everything that was said.
        </Empty>
      </Page>
    );
  }

  const standing = [now && `${count(now)} for today`, late && `${count(late)} late`].filter(Boolean).join(' and ');
  return (
    <Page
      before="Pipeline" title={`${sentence(plural(open.length, 'open company', 'open companies'))}${standing ? `, ${standing}` : ', and nothing is late'}.`}
      actions={<AddButton kind="lead" className="btn btn-main max-lg:hidden"><Plus /> Add company</AddButton>}
      band={<Field line marks={marks} today={today} picked={board ? undefined : stage} href={(s) => here({ stage: s === stage ? null : s, view: null, show: null })} />}
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBox placeholder="Search companies" className="min-w-0 flex-1 sm:max-w-72" />
        <nav className="switch sm:order-last sm:ml-auto" aria-label="View">
          <Link href={here({ view: null, show: null })} aria-current={!board} scroll={false} aria-label="List"><List /> <span className="max-sm:hidden">List</span></Link>
          <Link href={here({ view: 'board', show: null })} aria-current={board} scroll={false} aria-label="Board"><Columns3 /> <span className="max-sm:hidden">Board</span></Link>
        </nav>
        <div className="no-bar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5 max-sm:w-[calc(100%+2rem)] sm:mx-0 sm:px-0">
          <Filter name="due" label="When" all="Any time" options={DUE} />
          <Filter name="segment" label="Group" all="All groups" options={choices.segments} />
          {choices.owners.length > 1 && <Filter name="owner" label="Looked after by" all="Everyone" options={choices.owners} />}
          <ClearFilters names={['q', 'due', 'segment', 'owner', 'stage']} />
        </div>
      </div>

      {!rows.length ? (
        <Empty title="No company matches these filters" action={<Link href="/pipeline" className="btn">Show all companies</Link>} />
      ) : board ? (
        <LeadBoard leads={rows} today={today} />
      ) : (
        <>
          <LeadList leads={rows} today={today} />
          <div className="mt-4 flex items-center justify-between gap-4 text-sm text-faint">
            <span>{rows.length === total ? sentence(plural(total, 'company', 'companies')) : `${rows.length} of ${total} companies`}</span>
            {rows.length < total && <Link href={here({ show: limit + 50 })} scroll={false} className="btn">Show {Math.min(50, total - rows.length)} more</Link>}
          </div>
        </>
      )}
    </Page>
  );
}

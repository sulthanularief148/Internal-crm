import type { Metadata } from 'next';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { PriorityChip, StatusChip, statusWords } from '@/components/enquiries/chips';
import { Empty, Page } from '@/components/shell/page';
import { ClearFilters, Filter, SearchBox } from '@/components/ui/filters';
import { first, shown, withQuery, type Query } from '@/lib/address';
import { sinceLabel } from '@/lib/dates';
import { budgetOf, ENQUIRY_PRIORITIES, ENQUIRY_STATUSES } from '@/lib/enquiries';
import { plural, sentence } from '@/lib/words';
import { enquiryCounts, enquiryIndustries, listEnquiries } from '@/server/enquiries';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'Enquiries' };

const FILTERS = ['q', 'status', 'priority', 'industry'];

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const limit = shown(q, 40);
  const [, [{ rows, total }, counts, industries]] = await withUser(() =>
    Promise.all([listEnquiries({ q: first(q, 'q'), status: first(q, 'status'), priority: first(q, 'priority'), industry: first(q, 'industry'), limit }), enquiryCounts(), enquiryIndustries()]),
  );
  const all = counts.reduce((n, c) => n + Number(c.n), 0);
  const fresh = Number(counts.find((c) => c.status === 'New')?.n ?? 0);
  const title = fresh ? `${sentence(plural(fresh, 'new enquiry', 'new enquiries'))} ${fresh === 1 ? 'is' : 'are'} waiting for an answer.` : all ? 'Every enquiry has been looked at.' : 'No enquiries from the website yet.';
  return (
    <Page before="Enquiries from the website" title={title} actions={all > 0 && <a download href="/export/enquiries" className="btn"><Download /> Download for Excel</a>}>
      {all > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <SearchBox placeholder="Search a name or company" className="w-full sm:w-80" />
          <div className="no-bar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
            <Filter name="status" label="Status" all="Any status" options={ENQUIRY_STATUSES.map((s) => ({ value: s, label: `${statusWords(s)} (${Number(counts.find((c) => c.status === s)?.n ?? 0)})` }))} />
            <Filter name="priority" label="Priority" all="Any priority" options={[...ENQUIRY_PRIORITIES].reverse()} />
            {industries.length > 0 && <Filter name="industry" label="Industry" all="Any industry" options={industries} />}
            <ClearFilters names={FILTERS} />
          </div>
        </div>
      )}
      {rows.length ? (
        <>
          <ul className="board rows">
            {rows.map((e) => (
              <li key={e.id}>
                <Link href={`/enquiries/${e.id}`} className="row row-link">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2"><span className={`truncate text-text ${e.status === 'New' ? 'font-semibold' : 'font-medium'}`}>{e.name}{e.company_name && <span className="font-normal text-body">, {e.company_name}</span>}</span></span>
                    <span className="block truncate text-sm">{[e.service_required, budgetOf(e)].filter(Boolean).join(', ')}</span>
                  </span>
                  <span className="flex flex-none flex-col items-end gap-1 sm:flex-row-reverse sm:items-center sm:gap-4">
                    <span className="w-24 text-right text-[0.8125rem] text-faint">{sinceLabel(e.created_at)}</span>
                    <span className="flex gap-1.5"><PriorityChip priority={e.priority} />{e.pipeline_id && <span className="chip chip-good">In pipeline</span>}<StatusChip status={e.status} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between gap-4 text-sm text-faint">
            <span>{rows.length} of {total}</span>
            {rows.length < total && <Link href={withQuery('/enquiries', q, { show: limit + 40 })} scroll={false} className="btn">Show more</Link>}
          </div>
        </>
      ) : all ? (
        <Empty title="No enquiry matches these filters" action={<Link href="/enquiries" className="btn">Show all enquiries</Link>} />
      ) : (
        <Empty title="This is where the contact form on the website arrives">When someone sends it, their message shows up here at once, and an email tells WebFarm about it.</Empty>
      )}
    </Page>
  );
}

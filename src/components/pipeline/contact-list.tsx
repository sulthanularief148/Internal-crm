import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { Due } from '@/components/ui/due';
import { sinceLabel, TIME_ZONE, todayIn } from '@/lib/dates';
import { budgetOf } from '@/lib/enquiries';
import type { EnquiryRow } from '@/server/enquiries';
import type { LeadRow } from '@/server/leads';
import { LeadActions } from './lead-actions';
import { StageTag } from './stage';

const ROW = 'flex flex-wrap items-center gap-x-4 gap-y-3 p-4';
const TEXT = 'min-w-0 flex-1 basis-64';
const FOOT = 'mt-1.5 flex flex-wrap items-center gap-x-3.5 text-[0.8125rem]';

/** Who to get back to now: people who just wrote on the website, then companies with a step to take, each with its call button. */
export function ContactList({ enquiries = [], leads, today }: { enquiries?: EnquiryRow[]; leads: LeadRow[]; today: string }) {
  return (
    <ul className="board rows">
      {enquiries.map((e) => {
        const since = sinceLabel(e.created_at);
        const late = todayIn(TIME_ZONE, new Date(e.created_at)) < today;
        return (
          <li key={`enquiry-${e.id}`}>
            <Link href={`/enquiries/${e.id}`} className={`row-link ${ROW}`}>
              <span className={TEXT}>
                <span className="line-clamp-2 font-semibold leading-snug text-text">{e.name}{e.company_name && `, ${e.company_name}`}</span>
                <span className="mt-0.5 line-clamp-2">{[e.service_required, budgetOf(e)].filter(Boolean).join(', ')}</span>
                <span className={FOOT}>
                  <time dateTime={e.created_at} className={`num whitespace-nowrap ${late ? 'due-late' : 'due-today'}`}>{late ? `Wrote ${since === 'Yesterday' ? 'yesterday' : since}` : since}</time>
                  <span className="inline-flex items-center gap-1.5 font-medium text-violet-text"><Inbox className="h-3.5 w-3.5 flex-none" aria-hidden="true" />New from the website</span>
                </span>
              </span>
              <span className="btn">Read and answer</span>
            </Link>
          </li>
        );
      })}
      {leads.map((l) => (
        <li key={l.id} className={ROW}>
          <Link href={`/pipeline/${l.id}`} className={`group ${TEXT}`}>
            <span className="line-clamp-2 font-semibold leading-snug text-text group-hover:underline group-hover:underline-offset-3">{l.company}</span>
            <span className="mt-0.5 line-clamp-2">{l.next_step ?? 'No next step written'}</span>
            <span className={FOOT}><Due day={l.next_date} time={l.next_time} today={today} /><StageTag stage={l.stage} /></span>
          </Link>
          <LeadActions lead={l} words />
        </li>
      ))}
    </ul>
  );
}

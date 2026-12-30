import Link from 'next/link';
import { Fragment } from 'react';
import { Due } from '@/components/ui/due';
import { addDays, dayLabel } from '@/lib/dates';
import { isOpenStage } from '@/lib/sales';
import type { LeadRow } from '@/server/leads';
import { LeadActions } from './lead-actions';
import { StageTag } from './stage';

function groupOf(l: LeadRow, today: string): string {
  if (!isOpenStage(l.stage)) return 'Closed';
  if (!l.next_date) return 'No next step yet';
  if (l.next_date < today) return 'Late';
  if (l.next_date === today) return 'Today';
  return l.next_date <= addDays(today, 7) ? 'In the next 7 days' : 'Later';
}

/** Companies in the order they need attention, with a heading for each group. */
export function LeadList({ leads, today }: { leads: LeadRow[]; today: string }) {
  return (
    <div className="board overflow-hidden">
      <div className="lead-head" aria-hidden="true"><span>Company</span><span>Next step</span><span>Stage</span><span>Last contact</span><span /></div>
      <ul>
        {leads.map((l, i) => {
          const group = groupOf(l, today);
          const open = isOpenStage(l.stage);
          const place = [l.segment, l.city].filter(Boolean).join(', ');
          return (
            <Fragment key={l.id}>
              {(i === 0 || groupOf(leads[i - 1], today) !== group) && <li className={`group-name border-line ${i ? 'border-y' : 'border-b lg:border-t'}`}>{group}</li>}
              <li className="lead-row border-line [li.lead-row+&]:border-t">
                <Link href={`/pipeline/${l.id}`} className="truncate font-semibold text-text after:absolute after:inset-0" style={{ gridArea: 'name' }}>{l.company}</Link>
                <span className="place truncate text-[0.8125rem] text-faint" style={{ gridArea: 'place' }}>{place}</span>
                <span className="line-clamp-2 lg:line-clamp-1" style={{ gridArea: 'next' }}>
                  {open && l.next_step ? l.next_step : <span className="text-faint">{place || 'No details yet'}</span>}
                </span>
                <span data-area="due" style={{ gridArea: 'due' }}>{open && <Due day={l.next_date} time={l.next_time} today={today} />}</span>
                <span style={{ gridArea: 'stage' }}><StageTag stage={l.stage} /></span>
                <span className="last num text-[0.8125rem] text-faint" style={{ gridArea: 'last' }}>{l.last_touch ? dayLabel(l.last_touch, today) : 'Never'}</span>
                <span className="relative justify-self-end" style={{ gridArea: 'act' }}><LeadActions lead={l} small /></span>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </div>
  );
}

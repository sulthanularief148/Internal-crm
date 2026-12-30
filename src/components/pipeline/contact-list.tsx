import Link from 'next/link';
import { Due } from '@/components/ui/due';
import type { LeadRow } from '@/server/leads';
import { LeadActions } from './lead-actions';
import { StageTag } from './stage';

/** Companies with a step to take now, each with its call button. */
export function ContactList({ leads, today }: { leads: LeadRow[]; today: string }) {
  return (
    <ul className="board rows">
      {leads.map((l) => (
        <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
          <Link href={`/pipeline/${l.id}`} className="group min-w-0 flex-1 basis-64">
            <span className="flex items-baseline justify-between gap-3">
              <span className="line-clamp-2 min-w-0 font-semibold leading-snug text-text group-hover:underline group-hover:underline-offset-3">{l.company}</span>
              <Due day={l.next_date} time={l.next_time} today={today} className="flex-none" />
            </span>
            <span className="mt-0.5 line-clamp-2">{l.next_step ?? 'No next step written'}</span>
            <StageTag stage={l.stage} className="mt-1.5" />
          </Link>
          <LeadActions lead={l} words />
        </li>
      ))}
    </ul>
  );
}

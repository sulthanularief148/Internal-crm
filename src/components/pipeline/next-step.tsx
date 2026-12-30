'use client';

import Link from 'next/link';
import { CalendarPlus, Inbox, PenLine } from 'lucide-react';
import { saveLead } from '@/app/actions';
import { useMayChange } from '@/components/shell/who';
import { DrawerButton } from '@/components/ui/drawer';
import { Due } from '@/components/ui/due';
import { ActionForm, Day, Foot, Submit, Text } from '@/components/ui/form';
import { calendarLink } from '@/lib/dates';
import { LeadActions, type LeadBrief } from './lead-actions';

export interface NextValues extends LeadBrief {
  next_step: string | null;
  next_date: string | null;
  next_time: string | null;
  enquiry_id: number | null;
}

function StepForm({ lead, close }: { lead: NextValues; close: () => void }) {
  return (
    <ActionForm action={saveLead} onDone={close} hidden={{ id: lead.id }} className="space-y-4">
      <Text name="next_step" label="Next step" defaultValue={lead.next_step ?? ''} placeholder="Call and ask about the proposal" autoFocus />
      <Day name="next_date" label="When" defaultValue={lead.next_date} />
      <Text name="next_time" label="Time" type="time" optional defaultValue={lead.next_time ?? ''} className="!w-36" />
      <Foot><Submit>Save</Submit></Foot>
    </ActionForm>
  );
}

/** The one thing to do next, with the buttons to do it. */
export function NextStep({ lead, today }: { lead: NextValues; today: string }) {
  const mayChange = useMayChange();
  const has = !!(lead.next_step || lead.next_date);
  const long = (lead.next_step?.length ?? 0) > 70;
  return (
    <section className="board p-5" aria-label="Next step">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="!text-[0.8125rem] !font-semibold !tracking-normal !text-faint">Next step</h2>
          <p className={`mt-1 ${long ? 'text-[1.0625rem]' : 'font-head text-[1.25rem] tracking-[-0.012em]'} leading-snug ${has ? 'font-semibold text-text' : 'text-faint'}`}>{lead.next_step ?? (lead.next_date ? 'Contact them' : 'Nothing planned yet')}</p>
          <Due day={lead.next_date} time={lead.next_time} today={today} className="mt-1 block !text-[0.9375rem]" />
        </div>
        {mayChange && (
          <DrawerButton label={has ? 'Change' : 'Plan it'} icon={<PenLine />} title={`Next step for ${lead.company}`} className={`btn btn-sm flex-none ${has ? 'btn-quiet' : ''}`}>
            {(close) => <StepForm lead={lead} close={close} />}
          </DrawerButton>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5 empty:hidden">
        <LeadActions lead={lead} words />
        {lead.enquiry_id && <Link href={`/enquiries/${lead.enquiry_id}`} className="btn btn-quiet"><Inbox /> Read their enquiry</Link>}
        {lead.next_date && lead.next_date >= today && (
          <a className="btn btn-quiet" target="_blank" rel="noopener" href={calendarLink({ title: `${lead.next_step ?? 'Contact'}: ${lead.company}`, day: lead.next_date, time: lead.next_time, details: lead.phone ?? undefined })}><CalendarPlus /> Add to calendar</a>
        )}
      </div>
    </section>
  );
}

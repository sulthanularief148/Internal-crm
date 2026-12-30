'use client';

import { saveLead } from '@/app/actions';
import { ActionForm, Area, Choose, Day, Foot, Picks, Submit, Text } from '@/components/ui/form';
import type { Choices } from '@/components/shell/choices';
import { CONTACT_RULES, RULE_LABEL, STAGES } from '@/lib/sales';
import type { Result } from '@/lib/result';
import { More, PickOrType } from './parts';

export interface LeadValues {
  id: string;
  company: string;
  contact_name: string | null;
  segment: string | null;
  city: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  noticed: string | null;
  offer: string | null;
  fit: number | null;
  owner: string | null;
  notes: string | null;
  contact_rule: string;
  rule_note: string | null;
}

type Done = (r: Extract<Result, { ok: true }>) => void;

const FIT = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }));

export function LeadForm({ lead, choices, onDone }: { lead?: LeadValues; choices: Pick<Choices, 'segments' | 'owners'>; onDone: Done }) {
  const rules = CONTACT_RULES.map((r) => ({ value: r, label: RULE_LABEL[r] }));
  return (
    <ActionForm action={saveLead} onDone={onDone} hidden={{ id: lead?.id }} className="space-y-4" quiet={!lead}>
      <Text name="company" label="Company" defaultValue={lead?.company} autoFocus={!lead} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Text name="contact_name" label="Contact person" defaultValue={lead?.contact_name ?? ''} />
        <Text name="phone" label="Phone" type="tel" inputMode="tel" defaultValue={lead?.phone ?? ''} placeholder="+91 98765 43210" />
        <Text name="email" label="Email" type="email" inputMode="email" defaultValue={lead?.email ?? ''} />
        <Text name="website" label="Website" inputMode="url" defaultValue={lead?.website ?? ''} />
        <Text name="city" label="City" defaultValue={lead?.city ?? ''} />
        <PickOrType name="segment" label="Group" options={choices.segments} defaultValue={lead?.segment} empty="No group" other="New group" placeholder="Clinics, schools, travel" />
      </div>
      {!lead && (
        <>
          <Text name="next_step" label="First step" placeholder="Call and ask for the owner" />
          <Day name="next_date" label="When" />
        </>
      )}
      <More label={lead ? 'What we know' : 'More details'} open={!!lead}>
        <Area name="noticed" label="What we noticed" defaultValue={lead?.noticed} placeholder="Their website does not open on a phone" />
        <Area name="offer" label="What to offer" defaultValue={lead?.offer} />
        <Picks name="fit" label="Fit" options={FIT} defaultValue={lead?.fit ? String(lead.fit) : ''} none="Not rated" hint="5 is a company WebFarm can help the most" />
        <div className="grid gap-4 sm:grid-cols-2">
          <PickOrType name="owner" label="Who looks after it" options={choices.owners} defaultValue={lead?.owner} empty="Nobody yet" other="Another name" />
          {!lead && <Choose name="stage" label="Stage" options={STAGES.map((s) => ({ value: s, label: s }))} defaultValue="New" />}
        </div>
        <Area name="notes" label="Notes" defaultValue={lead?.notes} />
        {lead && (
          <>
            <Picks name="contact_rule" label="May we contact them?" options={rules} defaultValue={lead.contact_rule} />
            <Text name="rule_note" label="Why" optional defaultValue={lead.rule_note ?? ''} />
          </>
        )}
      </More>
      <Foot><Submit>{lead ? 'Save changes' : 'Add company'}</Submit></Foot>
    </ActionForm>
  );
}

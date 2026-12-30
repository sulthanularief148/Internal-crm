'use client';

import { Mail, MessageCircle, NotebookPen, Phone, Users } from 'lucide-react';
import { useState } from 'react';
import { saveTouch } from '@/app/actions';
import { ActionForm, Area, Choose, Day, Foot, Picks, Submit, Text } from '@/components/ui/form';
import type { Choices } from '@/components/shell/choices';
import type { Result } from '@/lib/result';
import { RESULT_LABEL, STAGES, TOUCH_KINDS, TOUCH_LABEL, type ContactRule, type TouchKind, type TouchResult } from '@/lib/sales';
import { LeadPicker, More, RuleNote } from './parts';

const ICON: Record<TouchKind, React.ReactNode> = { call: <Phone />, whatsapp: <MessageCircle />, email: <Mail />, meeting: <Users />, note: <NotebookPen /> };

/** The results that make sense for each kind of contact. */
const RESULTS: Record<TouchKind, TouchResult[]> = {
  call: ['no_answer', 'talked', 'not_interested'],
  whatsapp: ['sent', 'replied', 'no_answer', 'not_interested'],
  email: ['sent', 'replied', 'not_interested'],
  meeting: ['talked', 'not_interested'],
  note: [],
};

export function TouchForm({
  lead, leads, kind: startKind = 'call', onDone,
}: { lead?: { id: string; contact_rule: ContactRule; rule_note?: string | null; stage: string }; leads?: Choices['leads']; kind?: TouchKind; onDone: (r: Extract<Result, { ok: true }>) => void }) {
  const [kind, setKind] = useState<TouchKind>(startKind);
  const [picked, setPicked] = useState('');
  const current = lead ?? leads?.find((l) => l.id === picked);
  const mailing = kind === 'email' && current?.contact_rule === 'no_mail';
  return (
    <ActionForm action={saveTouch} onDone={onDone} hidden={{ id: lead?.id }} className="space-y-5">
      {!lead && leads && <LeadPicker leads={leads} onPick={setPicked} />}
      {lead && <RuleNote rule={lead.contact_rule} why={lead.rule_note} />}
      <Picks name="kind" label="What did you do?" options={TOUCH_KINDS.map((k) => ({ value: k, label: TOUCH_LABEL[k], icon: ICON[k] }))} value={kind} onChange={(v) => setKind(v as TouchKind)} />
      {mailing && <p className="note note-bad">This company should never get an email. Log it only if they wrote to you.</p>}
      {RESULTS[kind].length > 0 && <Picks key={kind} name="result" label="How did it go?" options={RESULTS[kind].map((r) => ({ value: r, label: RESULT_LABEL[r] }))} />}
      <Area name="note" label={kind === 'note' ? 'Note' : 'What was said'} rows={2} optional={kind !== 'note'} placeholder={kind === 'note' ? '' : 'They want to see a sample first'} />
      {kind !== 'note' && (
        <>
          <div className="space-y-4 rounded-2xl bg-soft p-4">
            <Text name="next_step" label="What next?" placeholder="Send the sample" hint="Leave this empty to take the company off your list." />
            <Day name="next_date" label="When" />
            <Text name="next_time" label="Time" type="time" optional className="!w-36" />
          </div>
          <More label="Change the stage or the day">
            <Choose name="stage" label="Stage" options={STAGES.map((s) => ({ value: s, label: s }))} empty="Move it by itself" hint="A reply moves the company to Replied. A first message moves it to Contacted." />
            <Day name="on_date" label="When was it" quick="past" hint="Leave empty for today." />
          </More>
        </>
      )}
      <Foot><Submit>{kind === 'note' ? 'Save note' : 'Log it'}</Submit></Foot>
    </ActionForm>
  );
}

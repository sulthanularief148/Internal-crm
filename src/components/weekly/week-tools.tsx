'use client';

import { PenLine, Target } from 'lucide-react';
import { saveTargets, saveWeek } from '@/app/actions';
import { useMayChange } from '@/components/shell/who';
import { DrawerButton } from '@/components/ui/drawer';
import { ActionForm, Area, Foot, Money, Submit, Text } from '@/components/ui/form';
import { dayLabel } from '@/lib/dates';
import { plainRupees } from '@/lib/money';
import type { Targets } from '@/server/settings';
import type { Week } from '@/server/weeks';

const FIELDS = [['touches', 'Contacts'], ['conversations', 'Conversations'], ['meetings', 'Meetings'], ['proposals', 'Proposals'], ['wins', 'Wins']] as const;

export function EditWeek({ week, label, className = 'btn btn-quiet btn-sm' }: { week: Week; label?: string; className?: string }) {
  if (!useMayChange()) return null;
  return (
    <DrawerButton label={label} icon={<PenLine />} ariaLabel={label ? undefined : `Change the week of ${dayLabel(week.week)}`} title={`Week of ${dayLabel(week.week)}`} className={className}>
      {(close) => (
        <ActionForm action={saveWeek} onDone={close} hidden={{ week: week.week }} className="space-y-4">
          <p>The panel counts calls, messages and meetings that are logged. Type a number only when something was done outside the panel. An empty box uses the count.</p>
          <div className="grid grid-cols-2 gap-4">
            {FIELDS.map(([k, name]) => (
              <Text key={k} name={k} label={name} inputMode="numeric" className="num" defaultValue={week.typed.includes(k) ? String(week[k]) : ''} placeholder={String(week.counted[k])} hint={`${week.counted[k]} counted`} />
            ))}
            <Money name="signed" label="Amount signed" defaultValue={week.signed_paise ? plainRupees(week.signed_paise) : ''} />
          </div>
          <Area name="note" label="Note" optional defaultValue={week.note} />
          <Foot><Submit>Save the week</Submit></Foot>
        </ActionForm>
      )}
    </DrawerButton>
  );
}

export function EditTargets({ targets }: { targets: Targets }) {
  return (
    <DrawerButton label="Targets" icon={<Target />} title="Weekly targets" className="btn">
      {(close) => (
        <ActionForm action={saveTargets} onDone={close} className="space-y-4">
          <p>What the team should reach every week.</p>
          <div className="grid grid-cols-2 gap-4">
            {FIELDS.slice(0, 4).map(([k, name]) => <Text key={k} name={k} label={name} inputMode="numeric" className="num" defaultValue={String(targets[k as keyof Targets])} />)}
          </div>
          <Foot><Submit>Save targets</Submit></Foot>
        </ActionForm>
      )}
    </DrawerButton>
  );
}

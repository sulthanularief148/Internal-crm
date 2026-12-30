'use client';

import { Check, MessageSquarePlus, PenLine, Trash2, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import { askPartners, removeDecision, savePartner, saveShares, vote } from '@/app/actions';
import { useMayChange } from '@/components/shell/who';
import { ConfirmButton, useRun } from '@/components/ui/confirm';
import { DrawerButton } from '@/components/ui/drawer';
import { ActionForm, Area, Foot, Money, Picks, Submit, Text, useFormState } from '@/components/ui/form';
import { percentLabel, plainRupees, toBasisPoints } from '@/lib/money';
import type { Partner } from '@/server/partners';

function ShareSum({ total }: { total: number }) {
  const { errors } = useFormState();
  const right = total === 10_000;
  return (
    <p className={`note ${right ? 'note-good' : 'note-warn'}`} role="status" data-invalid={errors.shares ? true : undefined}>
      {right ? 'The shares add up to 100%.' : `The shares add up to ${percentLabel(total)}. They must add up to exactly 100%.`}
    </p>
  );
}

function SharesForm({ partners, done }: { partners: Partner[]; done: () => void }) {
  const [typed, setTyped] = useState<Record<string, string>>(() => Object.fromEntries(partners.map((p) => [p.id, String(p.share_bp / 100)])));
  const total = partners.reduce((n, p) => n + (toBasisPoints(typed[p.id]) ?? 0), 0);
  return (
    <ActionForm action={saveShares} onDone={done} className="space-y-5">
      <p>These follow the signed LLP agreement. Change them only when the agreement changes.</p>
      {partners.map((p) => (
        <fieldset key={p.id} className="grid grid-cols-[7rem_1fr] gap-3 rounded-2xl bg-soft p-4">
          <legend className="float-left col-span-2 w-full font-semibold text-text">{p.name}</legend>
          <Text name={`share_${p.id}`} label="Share in %" inputMode="decimal" value={typed[p.id]} onChange={(e) => setTyped((t) => ({ ...t, [p.id]: e.target.value }))} className="num" />
          <Money name={`capital_${p.id}`} label="Agreed capital" defaultValue={plainRupees(p.capital_paise)} />
        </fieldset>
      ))}
      <ShareSum total={total} />
      <Foot><Submit disabled={total !== 10_000}>Save shares</Submit></Foot>
    </ActionForm>
  );
}

export function EditShares({ partners }: { partners: Partner[] }) {
  return <DrawerButton label="Edit shares" icon={<PenLine />} title="Profit shares and capital" className="btn btn-quiet btn-sm">{(close) => <SharesForm partners={partners} done={close} />}</DrawerButton>;
}

export function AddPartner({ className = 'btn btn-quiet btn-sm' }: { className?: string }) {
  return (
    <DrawerButton label="Add a partner" icon={<UserPlus />} title="Add a partner" className={className}>
      {(close) => (
        <ActionForm action={savePartner} onDone={close} className="space-y-4">
          <Text name="name" label="Name used every day" autoFocus />
          <Text name="full_name" label="Full name, as in the agreement" optional />
          <Money name="capital" label="Agreed capital" optional />
          <p className="note">A new partner starts with no share of the profit. Set it afterwards with Edit shares.</p>
          <Foot><Submit>Add partner</Submit></Foot>
        </ActionForm>
      )}
    </DrawerButton>
  );
}

export function AskPartners({ className = 'btn' }: { className?: string }) {
  if (!useMayChange()) return null;
  return (
    <DrawerButton label="Ask the partners" icon={<MessageSquarePlus />} title="Ask the partners" className={className}>
      {(close) => (
        <ActionForm action={askPartners} onDone={close} className="space-y-4">
          <Area name="title" label="What should they decide?" rows={2} placeholder="Buy the name board for Rs 2,400?" />
          <Area name="detail" label="Details" optional rows={4} />
          <label className="flex items-start gap-3">
            <input type="checkbox" name="big" className="mt-0.5 h-5 w-5 flex-none accent-[#8800fa]" />
            <span>This is a big decision, so it needs 75% instead of more than half. Use it for a new partner, a sale, closing the company or changing the agreement.</span>
          </label>
          <Foot><Submit>Ask them</Submit></Foot>
        </ActionForm>
      )}
    </DrawerButton>
  );
}

const answer = (id: string, v: 'yes' | 'no') => {
  const f = new FormData();
  f.set('id', id);
  f.set('vote', v);
  return f;
};

/** The partner who owns the panel answers for themselves with one tap. */
export function VoteButtons({ id, given }: { id: string; given?: 'yes' | 'no' }) {
  const [pending, run] = useRun();
  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 text-sm">{given ? 'Your answer' : 'What do you say?'}</span>
      <button type="button" className={`btn btn-sm ${given ? 'btn-line' : 'btn-main'}`} aria-pressed={given === 'yes'} disabled={pending || given === 'yes'} onClick={() => run(() => vote(answer(id, 'yes')))}><Check /> Yes</button>
      <button type="button" className="btn btn-sm btn-line" aria-pressed={given === 'no'} disabled={pending || given === 'no'} onClick={() => run(() => vote(answer(id, 'no')))}><X /> No</button>
    </div>
  );
}

/** The owner writes down an answer someone gave elsewhere. */
export function NoteAnswer({ id, title, partners, label }: { id: string; title: string; partners: { id: string; name: string }[]; label: string }) {
  return (
    <DrawerButton label={label} icon={<PenLine />} title={label} className="btn btn-quiet btn-sm">
      {(close) => (
        <ActionForm action={vote} onDone={close} hidden={{ id }} className="space-y-5">
          <p>{title}</p>
          <Picks name="partner_id" label="Who answered?" options={partners.map((p) => ({ value: p.id, label: p.name }))} />
          <Picks name="vote" label="What did they say?" options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
          <Text name="how" label="How did they tell you?" placeholder="WhatsApp group, 28 Dec" />
          <Foot><Submit>Save the answer</Submit></Foot>
        </ActionForm>
      )}
    </DrawerButton>
  );
}

export function RemoveQuestion({ id }: { id: string }) {
  return <ConfirmButton icon={<Trash2 />} ariaLabel="Remove this question" className="btn btn-quiet btn-icon btn-sm" title="Remove this question?" text="The answers go with it. They stay readable in History." yes="Remove" run={() => removeDecision(id)} />;
}

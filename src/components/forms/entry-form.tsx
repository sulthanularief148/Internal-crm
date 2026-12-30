'use client';

import { ArrowLeftRight, HandCoins, Landmark, Receipt, Wallet } from 'lucide-react';
import { useState } from 'react';
import { saveEntry } from '@/app/actions';
import { ActionForm, Area, Choose, Day, Foot, Money, Picks, Submit, Text } from '@/components/ui/form';
import { Photos, type Ready } from '@/components/ui/photos';
import type { Choices } from '@/components/shell/choices';
import { todayIn } from '@/lib/dates';
import type { EntryKind, Proof } from '@/lib/ledger';
import type { Result } from '@/lib/result';
import { More, people, PickOrType } from './parts';

export interface EntryValues {
  id: string;
  kind: EntryKind;
  what: string;
  /** Rupees as text, ready for the box. */
  amount: string;
  from: string | null;
  to: string | null;
  on_date: string | null;
  date_note: string | null;
  tax: string;
  category: string | null;
  supplier: string | null;
  project_id: string | null;
  ref: string | null;
  bill_proof: Proof;
  pay_proof: Proof;
  proof_needed: string | null;
  proof_from: string | null;
  note: string | null;
}

const KINDS: { value: EntryKind; label: string; icon: React.ReactNode }[] = [
  { value: 'cost', label: 'We paid a bill', icon: <Receipt /> },
  { value: 'client', label: 'A client paid us', icon: <HandCoins /> },
  { value: 'transfer', label: 'Money between partners', icon: <ArrowLeftRight /> },
  { value: 'capital', label: 'Partner capital', icon: <Landmark /> },
  { value: 'fee', label: 'Project fee', icon: <Wallet /> },
];

const WHAT: Record<EntryKind, string> = {
  cost: 'LLP seal',
  client: 'Advance for the website',
  transfer: 'Paid back for the domain bill',
  capital: 'Capital for the LLP',
  fee: 'Fee for the website project',
};

const PROOF = [
  { value: 'yes', label: 'We have it' },
  { value: 'part', label: 'Part of it' },
  { value: 'no', label: 'Missing' },
  { value: 'na', label: 'Not needed' },
];

export function EntryForm({
  entry, choices, kind: startKind = 'cost', fixed, preset, photos, fileId, onDone,
}: {
  entry?: EntryValues;
  choices: Choices;
  kind?: EntryKind;
  /** Keeps the kind, for the quick "add a bill" button. */
  fixed?: boolean;
  preset?: Record<string, string | null | undefined>;
  photos?: Ready[];
  /** A photo already in Receipts that belongs to this new entry. */
  fileId?: string | null;
  onDone: (r: Extract<Result, { ok: true }>) => void;
}) {
  const [kind, setKind] = useState<EntryKind>(entry?.kind ?? startKind);
  const mine = choices.me.partner_id ? `partner:${choices.me.partner_id}` : null;
  const everyone = people(choices, true);
  const projects = choices.projects.map((p) => ({ value: p.id, label: p.name }));
  const from = entry?.from ?? preset?.from ?? null;
  const to = entry?.to ?? preset?.to ?? null;
  const owner = choices.me.role === 'owner';
  const project = (
    <Choose
      name="project_id" label="Project" options={projects} defaultValue={entry?.project_id ?? preset?.project_id} empty={kind === 'client' ? 'Not for a project' : 'None'}
      hint={kind === 'cost' ? 'Choose one only when the bill was for that client.' : undefined}
    />
  );
  return (
    <ActionForm action={saveEntry} onDone={onDone} hidden={{ id: entry?.id, file_id: fileId }} className="space-y-5" quiet={!entry}>
      {fixed && !entry ? <input type="hidden" name="kind" value={kind} /> : (
        <Picks name="kind" label="What kind of money is it?" options={owner || kind === 'fee' ? KINDS : KINDS.filter((k) => k.value !== 'fee')} value={kind} onChange={(v) => setKind(v as EntryKind)} />
      )}
      {!entry && kind === 'cost' && !fileId && <Photos name="bill" label="Photo of the bill" hint="Take a photo, or pick a screenshot or PDF." initial={photos} />}
      <Money name="amount" label="Amount" big defaultValue={entry?.amount ?? preset?.amount ?? ''} hint={kind === 'fee' && !entry ? 'Leave empty to book what is still due on the project.' : undefined} />
      <Text name="what" label="What was it for?" defaultValue={entry?.what ?? preset?.what ?? ''} placeholder={WHAT[kind]} />
      {kind === 'cost' && (
        <>
          <Picks name="from" label="Who paid?" options={everyone} defaultValue={from ?? mine} />
          <PickOrType name="category" label="Category" options={choices.categories} defaultValue={entry?.category} empty="Choose a category" other="New category" />
        </>
      )}
      {kind === 'client' && (
        <>
          {project}
          <Picks name="to" label="Who received it?" options={everyone} defaultValue={to ?? mine} />
        </>
      )}
      {kind === 'transfer' && (
        <>
          <Picks name="from" label="Who gave the money?" options={everyone} defaultValue={from} />
          <Picks name="to" label="Who received it?" options={everyone} defaultValue={to} />
        </>
      )}
      {kind === 'capital' && (
        <>
          <Picks name="from" label="Whose capital is it?" options={people(choices)} defaultValue={from} />
          <Picks name="to" label="Where was it paid?" options={everyone} defaultValue={to ?? 'bank'} />
        </>
      )}
      {kind === 'fee' && (
        <>
          {project}
          <Picks name="to" label="Which partner earned it?" options={people(choices)} defaultValue={to} />
        </>
      )}
      <Day name="on_date" label="Date" quick="past" defaultValue={entry ? entry.on_date : (preset?.on_date ?? todayIn())} hint={entry?.date_note ?? undefined} />
      {!entry && kind !== 'fee' && <Photos name="payment" label="Payment screenshot" hint={kind === 'cost' ? 'The screenshot from the payment app, if you have it.' : undefined} />}
      {entry && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Choose name="bill_proof" label="Bill" options={PROOF} defaultValue={entry.bill_proof} />
          <Choose name="pay_proof" label="Payment proof" options={PROOF} defaultValue={entry.pay_proof} />
        </div>
      )}
      <More open={entry ? !!(entry.supplier || entry.ref || entry.note || entry.proof_needed) : kind === 'cost' && !!preset?.project_id}>
        {kind === 'cost' && (
          <>
            <Text name="supplier" label="Shop or company" defaultValue={entry?.supplier ?? ''} suggest={choices.suppliers} />
            <Money name="tax" label="GST in the bill" optional defaultValue={entry?.tax ?? ''} />
            {project}
          </>
        )}
        <Text name="ref" label="Bill or payment number" optional defaultValue={entry?.ref ?? ''} />
        <Text name="proof_needed" label="Proof still missing" optional defaultValue={entry?.proof_needed ?? ''} placeholder="Payment screenshot" />
        <Text name="proof_from" label="Who can send it" optional defaultValue={entry?.proof_from ?? ''} suggest={choices.partners.map((p) => p.name)} />
        {entry && <Text name="date_note" label="Note about the date" optional defaultValue={entry.date_note ?? ''} />}
        <Area name="note" label="Note" defaultValue={entry?.note} rows={2} />
      </More>
      <Foot><Submit>{entry ? 'Save changes' : kind === 'cost' ? 'Save bill' : 'Save'}</Submit></Foot>
    </ActionForm>
  );
}

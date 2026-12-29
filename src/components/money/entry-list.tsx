import Link from 'next/link';
import { Fragment } from 'react';
import { SlipPair, type SlipFile } from '@/components/files/slip';
import { dayLabel, monthLabel } from '@/lib/dates';
import { partiesOf, PROOF_LABEL, proofState } from '@/lib/ledger';
import { rupees } from '@/lib/money';
import type { EntryWithFiles } from '@/server/money';
import type { Partner } from '@/server/partners';
import { partyName } from './names';

/** Who moved the money, in one short phrase. */
export function movement(e: Pick<EntryWithFiles, 'kind' | 'debit' | 'credit'>, partners: Partner[]): string {
  const { from, to } = partiesOf(e.kind, e.debit, e.credit);
  switch (e.kind) {
    case 'client':
      return `Received ${to === 'bank' ? 'in' : 'by'} ${partyName(to, partners)}`;
    case 'cost':
      return `Paid ${from === 'bank' ? 'from' : 'by'} ${partyName(from, partners)}`;
    case 'fee':
      return `Earned by ${partyName(to, partners)}`;
    case 'capital':
      return `Capital from ${partyName(from, partners)}`;
    default:
      return `From ${partyName(from, partners)} to ${partyName(to, partners)}`;
  }
}

/** For the middle of a line: "Paid by Asha" becomes "paid by Asha". */
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export const slipFiles = (e: Pick<EntryWithFiles, 'files'>): SlipFile[] => e.files.map((f) => ({ id: f.id, title: f.title, mime: f.mime, variants: f.variants, detail: f.detail, source_url: f.source_url, is_copy: f.is_copy, role: f.role }));

export function EntryList({ entries, partners, today, months }: { entries: EntryWithFiles[]; partners: Partner[]; today: string; months?: boolean }) {
  const groupOf = (e: EntryWithFiles) => (e.on_date ? monthLabel(e.on_date.slice(0, 7), true) : 'Date not known');
  return (
    <ul className="board overflow-hidden">
      {entries.map((e, i) => {
        const state = proofState(e.bill_proof, e.pay_proof);
        const start = months && (i === 0 || groupOf(entries[i - 1]) !== groupOf(e));
        const income = e.kind === 'client';
        return (
          <Fragment key={e.id}>
            {start && <li className={`group-name border-line ${i ? 'border-y' : 'border-b'}`}>{groupOf(e)}</li>}
            <li className={`relative flex items-center gap-3.5 border-line py-2.5 pl-4 pr-4 hover:bg-[light-dark(#faf8ff,#272040)] ${i && !start ? 'border-t' : ''} ${e.cancelled_at ? 'opacity-60' : ''}`}>
              <span className="relative z-[1] flex w-[62px] flex-none justify-center"><SlipPair entry={e.id} what={e.what} files={slipFiles(e)} bill={e.cancelled_at ? 'na' : e.bill_proof} pay={e.cancelled_at ? 'na' : e.pay_proof} /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <Link href={`/money/${e.no}`} className={`line-clamp-2 font-medium text-text after:absolute after:inset-0 ${e.cancelled_at ? 'line-through' : ''}`}>{e.what}</Link>
                  <span className={`num flex-none font-semibold ${income ? 'text-good-text' : 'text-text'}`}>{income && <span aria-label="received">+</span>}{rupees(e.amount)}</span>
                </span>
                <span className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-3 text-[0.8125rem] text-faint">
                  <span className="min-w-0">{[e.on_date ? dayLabel(e.on_date, today) : null, e.on_date ? lower(movement(e, partners)) : movement(e, partners), e.category].filter(Boolean).join(', ')}</span>
                  {state !== 'complete' && !e.cancelled_at && <span className={`flex-none font-medium ${state === 'missing' ? 'text-bad-text' : 'text-warn-text'}`}>{PROOF_LABEL[state]}</span>}
                </span>
              </span>
            </li>
          </Fragment>
        );
      })}
    </ul>
  );
}

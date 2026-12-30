import { monthLabel } from '@/lib/dates';
import type { MoneySummary } from '@/lib/ledger';
import { compactRupees, percentLabel, rupees } from '@/lib/money';
import { niceTicks } from '@/lib/scale';
import { AsTable, Bar, Plot } from './frame';

/** What came in against what went out, on one scale. */
export function InOut({ received, spent }: { received: number; spent: number }) {
  const top = Math.max(received, spent, 1);
  return (
    <dl className="space-y-3">
      {([['Received', received, 'var(--in)'], ['Spent', spent, 'var(--out)']] as const).map(([name, n, color]) => (
        <div key={name}>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-sm">{name}</dt>
            <dd className="num font-head text-lg font-semibold tracking-[-0.01em] text-text">{rupees(n)}</dd>
          </div>
          <div className="mt-1 h-2.5 rounded-full bg-soft"><div className="h-full rounded-full" style={{ width: `max(${(n / top) * 100}%, 4px)`, background: color }} /></div>
        </div>
      ))}
    </dl>
  );
}

/** The same two amounts, large, for the head of a page. */
export function InOutBand({ received, spent }: { received: number; spent: number }) {
  const top = Math.max(received, spent, 1);
  return (
    <dl className="grid max-w-3xl gap-x-10 gap-y-4 sm:grid-cols-2">
      {([['Received', received, 'var(--in)'], ['Spent', spent, 'var(--out)']] as const).map(([name, n, color]) => (
        <div key={name}>
          <dt className="text-sm font-medium text-on-frame-2">{name}</dt>
          <dd>
            <span className="num font-head text-2xl font-semibold tracking-[-0.02em] text-on-frame">{rupees(n)}</span>
            <span className="mt-2 block h-2.5 rounded-full bg-frame-2"><span className="block h-full rounded-full" style={{ width: n ? `max(${(n / top) * 100}%, 4px)` : 0, background: color }} /></span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Money in and out by month. */
export function MonthBars({ s, last = 6 }: { s: MoneySummary; last?: number }) {
  const months = s.months.slice(-last);
  if (!months.length) return <p className="text-sm text-faint">No dated entries yet.</p>;
  const ticks = niceTicks(Math.max(...months.flatMap((m) => [m.in, m.out])) / 100).map((t) => t * 100);
  const top = ticks[ticks.length - 1];
  const loose = s.undated.in + s.undated.out > 0;
  return (
    <div>
      <div className="mb-4 flex gap-4">
        <span className="key" style={{ '--k': 'var(--in)' } as React.CSSProperties}>Received</span>
        <span className="key" style={{ '--k': 'var(--out)' } as React.CSSProperties}>Spent</span>
      </div>
      <Plot
        ticks={ticks} format={compactRupees} label="Money received and spent, by month"
        labels={months.map((m) => <span key={m.month} className="flex-1 text-center">{monthLabel(m.month)}</span>)}
      >
        {months.map((m) => (
          <span key={m.month} className="flex h-full flex-1 items-end justify-center gap-[2px] px-1">
            <span className="flex h-full w-full max-w-6 items-end"><Bar value={m.in} top={top} color="var(--in)" tip={`${monthLabel(m.month, true)}\nReceived ${rupees(m.in)}`} /></span>
            <span className="flex h-full w-full max-w-6 items-end"><Bar value={m.out} top={top} color="var(--out)" tip={`${monthLabel(m.month, true)}\nSpent ${rupees(m.out)}`} /></span>
          </span>
        ))}
      </Plot>
      {loose && (
        <p className="hint mt-3">
          Not drawn, because the date is not known: {[s.undated.in && `${rupees(s.undated.in)} received`, s.undated.out && `${rupees(s.undated.out)} spent`].filter(Boolean).join(' and ')}.
        </p>
      )}
      <AsTable caption="Money by month" head={['Month', 'Received', 'Spent']} rows={[...months.map((m) => [monthLabel(m.month, true), rupees(m.in), rupees(m.out)]), ...(loose ? [['No date', rupees(s.undated.in), rupees(s.undated.out)]] : [])]} />
    </div>
  );
}

export interface ShareRow {
  id: string;
  name: string;
  share_bp: number;
}

export const partnerColor = (i: number) => `var(--p${(i % 5) + 1})`;

/** The whole profit as one bar, cut the way it is shared. */
export function ShareBar({ partners }: { partners: ShareRow[] }) {
  return (
    <div className="flex h-11 gap-[2px]" role="img" aria-label={`Profit shares: ${partners.map((p) => `${p.name} ${percentLabel(p.share_bp)}`).join(', ')}`}>
      {partners.map((p, i) => (
        <span
          key={p.id} data-tip={`${p.name}\n${percentLabel(p.share_bp)} of the profit`} className="mark min-w-1 first:rounded-l-[10px] last:rounded-r-[10px]"
          style={{ width: `${p.share_bp / 100}%`, background: partnerColor(i) }}
        />
      ))}
    </div>
  );
}

/** Who is owed what: to the right WebFarm owes the partner, to the left the partner owes WebFarm. */
export function BalanceBar({ amount, top, tip }: { amount: number; top: number; tip: string }) {
  const w = `${(Math.abs(amount) / top) * 100}%`;
  return (
    <span className="grid h-3 grid-cols-[1fr_4fr] items-center" data-tip={tip}>
      <span className="flex h-full justify-end border-r border-line-2">{amount < 0 && <span className="h-full rounded-l-[4px]" style={{ width: `max(${w}, 3px)`, background: 'var(--in)' }} />}</span>
      <span className="flex h-full">{amount > 0 && <span className="h-full rounded-r-[4px]" style={{ width: `max(${w}, 3px)`, background: 'var(--out)' }} />}</span>
    </span>
  );
}

export interface Piece {
  name: string;
  amount: number;
  color: string;
}

/** Where one amount went, as pieces of the same bar. */
export function Pieces({ pieces, total, label }: { pieces: Piece[]; total: number; label: string }) {
  const shown = pieces.filter((p) => p.amount > 0);
  return (
    <div className="flex h-7 gap-[2px]" role="img" aria-label={`${label}: ${shown.map((p) => `${p.name} ${rupees(p.amount)}`).join(', ')}`}>
      {shown.map((p) => (
        <span key={p.name} className="mark first:rounded-l-[8px] last:rounded-r-[8px]" data-tip={`${p.name}\n${rupees(p.amount)}`} style={{ width: `${(p.amount / total) * 100}%`, minWidth: 3, background: p.color }} />
      ))}
    </div>
  );
}

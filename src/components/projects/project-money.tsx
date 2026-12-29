import { Pieces } from '@/components/charts/money';
import type { ProjectMoney } from '@/lib/ledger';
import { rupees } from '@/lib/money';
import { share } from '@/lib/words';

/** What the client paid, and where that money went. */
export function projectPieces(m: ProjectMoney) {
  return [
    { name: 'Its own bills', amount: m.bills, color: 'var(--out)' },
    { name: 'Partner fees', amount: Math.max(0, m.fee_due), color: 'var(--s3)' },
    { name: 'Left for WebFarm', amount: Math.max(0, m.webfarm), color: 'var(--good)' },
  ];
}

/** Paid so far, out of the agreed price. */
export function PaidBar({ received, price }: { received: number; price: number | null }) {
  if (!price) return received ? <p className="text-sm"><b className="num">{rupees(received)}</b> received</p> : <p className="text-sm text-faint">No price agreed yet</p>;
  const left = price - received;
  return (
    <div data-tip={`Agreed price ${rupees(price)}\n${rupees(received)} received`}>
      <p className="flex items-baseline justify-between gap-3 text-sm">
        <span><b className="num">{rupees(received)}</b> of <span className="num">{rupees(price)}</span></span>
        <span className="num text-faint">{left > 0 ? `${rupees(left)} to come` : 'paid in full'}</span>
      </p>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full" style={{ width: received ? `max(${share(received, price)}%, 4px)` : 0, background: left <= 0 ? 'var(--good)' : 'var(--violet)' }} /></div>
    </div>
  );
}

export function WhereItGoes({ m }: { m: ProjectMoney }) {
  const pieces = projectPieces(m);
  const total = pieces.reduce((n, p) => n + p.amount, 0);
  return (
    <div>
      {total > 0 && <Pieces pieces={pieces} total={total} label="Where the client's money went" />}
      <dl className="mt-3 space-y-2">
        {pieces.map((p) => (
          <div key={p.name} className="flex items-baseline justify-between gap-4">
            <dt className="key !text-[0.9375rem]" style={{ '--k': p.color } as React.CSSProperties}>{p.name}</dt>
            <dd className="num font-semibold text-text">{rupees(p.amount)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

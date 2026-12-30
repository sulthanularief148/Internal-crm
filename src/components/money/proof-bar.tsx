import type { MoneySummary } from '@/lib/ledger';
import { plural, sentence } from '@/lib/words';

const PARTS = [['complete', 'Complete', 'var(--good)'], ['part', 'Part of it', 'var(--warn)'], ['missing', 'Nothing yet', 'var(--bad)']] as const;

/** How many entries have their bill and payment proof. */
export function ProofBar({ proof }: { proof: MoneySummary['proof'] }) {
  const total = proof.complete + proof.part + proof.missing;
  if (!total) return null;
  return (
    <div>
      <div className="flex h-3 gap-[2px]" role="img" aria-label={PARTS.map(([k, label]) => `${label}: ${proof[k]}`).join(', ')}>
        {PARTS.filter(([k]) => proof[k]).map(([k, label, color]) => (
          <span key={k} className="mark first:rounded-l-full last:rounded-r-full" style={{ width: `${(proof[k] / total) * 100}%`, background: color }} data-tip={`${label}\n${sentence(plural(proof[k], 'entry', 'entries'))}`} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {PARTS.map(([k, label, color]) => <li key={k} className="key" style={{ '--k': color } as React.CSSProperties}>{label} <b className="num">{proof[k]}</b></li>)}
      </ul>
    </div>
  );
}

import { BalanceBar } from '@/components/charts/money';
import { rupees } from '@/lib/money';
import type { Partner } from '@/server/partners';

export const balanceWords = (n: number) => (n > 0 ? 'to be paid back' : n < 0 ? 'owes WebFarm' : 'nothing open');

/** One balance as a bar. Bars start in the middle only when somebody owes WebFarm. */
export function BalanceLine({ name, amount, top, both }: { name: string; amount: number; top: number; both: boolean }) {
  const tip = `${name}\n${rupees(Math.abs(amount))} ${balanceWords(amount)}`;
  if (both) return <BalanceBar amount={amount} top={top} tip={tip} />;
  return (
    <span className="block h-2.5 rounded-full bg-soft" data-tip={tip}>
      <span className="block h-full rounded-full" style={{ width: amount ? `max(${(amount / top) * 100}%, 4px)` : 0, background: 'var(--out)' }} />
    </span>
  );
}

/** The largest balance, and whether money is owed in both directions. */
export function balanceScale(partners: Partner[], balances: Record<string, number>): { top: number; both: boolean } {
  const all = partners.map((p) => balances[p.id] ?? 0);
  return { top: Math.max(1, ...all.map(Math.abs)), both: all.some((n) => n < 0) };
}

/** What WebFarm owes each partner, or a partner owes WebFarm. */
export function Balances({ partners, balances }: { partners: Partner[]; balances: Record<string, number> }) {
  const scale = balanceScale(partners, balances);
  return (
    <ul className="space-y-4">
      {partners.filter((p) => p.active || balances[p.id]).map((p) => {
        const n = balances[p.id] ?? 0;
        return (
          <li key={p.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="font-medium text-text">{p.name}</span>
              <span className="text-sm"><b className="num text-[0.9375rem]">{rupees(Math.abs(n))}</b> {balanceWords(n)}</span>
            </div>
            <BalanceLine name={p.name} amount={n} {...scale} />
          </li>
        );
      })}
    </ul>
  );
}

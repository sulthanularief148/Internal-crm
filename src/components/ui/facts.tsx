import type { ReactNode } from 'react';

export type Fact = [name: string, value: ReactNode];

/** Names on the left, what they say on the right. A fact nobody filled in is left out. */
export function Facts({ items }: { items: Fact[] }) {
  return (
    <dl className="board rows">
      {items.filter(([, value]) => value).map(([name, value]) => (
        <div key={name} className="grid grid-cols-[fit-content(50%)_minmax(0,1fr)] gap-4 px-4 py-3 sm:gap-6">
          <dt className="text-faint">{name}</dt>
          <dd className="break-words text-right font-medium text-text">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

import Link from 'next/link';

const TABS = [['/money', 'Overview'], ['/money/log', 'All entries'], ['/money/receipts', 'Receipts'], ['/partners', 'Partners']] as const;

/** The parts of the money book, close to the thumb on a phone. */
export function MoneyTabs({ here }: { here: (typeof TABS)[number][0] }) {
  return (
    <nav className="tabs mb-6 lg:hidden" aria-label="Money pages">
      {TABS.map(([href, label]) => <Link key={href} href={href} className="tab" aria-current={href === here ? 'page' : undefined}>{label}</Link>)}
    </nav>
  );
}

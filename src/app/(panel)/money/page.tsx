import type { Metadata } from 'next';
import Link from 'next/link';
import { Camera, Plus } from 'lucide-react';
import { InOutBand, MonthBars } from '@/components/charts/money';
import { BarList } from '@/components/charts/simple';
import { Balances } from '@/components/money/balances';
import { EntryList } from '@/components/money/entry-list';
import { ProofBar } from '@/components/money/proof-bar';
import { MoneyTabs } from '@/components/money/tabs';
import { AddButton } from '@/components/shell/add-button';
import { Empty, Page, Part } from '@/components/shell/page';
import { todayIn } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { plural } from '@/lib/words';
import { listEntries, moneySummary } from '@/server/money';
import { listPartners } from '@/server/partners';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'Money' };

export default async function MoneyPage() {
  const [, [m, partners, { rows, total }]] = await withUser(() => Promise.all([moneySummary(), listPartners(), listEntries({ limit: 6 })]));
  const actions = (
    <>
      <AddButton kind="bill"><Camera /> Add a bill</AddButton>
      <AddButton kind="money" className="btn"><Plus /> Other money</AddButton>
    </>
  );
  if (!total) {
    return (
      <Page before="Money" title="The money book is empty." actions={actions}>
        <MoneyTabs here="/money" />
        <Empty title="No bills or payments yet">Every bill and payment stands here with its photo. The panel works out who is owed what and how much profit there is.</Empty>
      </Page>
    );
  }
  const title = m.result < 0 ? `WebFarm has spent ${rupees(-m.result)} more than it received.` : m.result > 0 ? `WebFarm has ${rupees(m.result)} left after all costs.` : 'WebFarm has spent exactly what it received.';
  const open = m.proof.part + m.proof.missing;
  return (
    <Page before="Money" title={title} actions={actions} band={<InOutBand received={m.received} spent={m.spent} />}>
      <MoneyTabs here="/money" />
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <Part title="Month by month"><MonthBars s={m} /></Part>
          <Part title="Latest entries" aside={<Link href="/money/log" className="link text-sm">All {plural(total, 'entry', 'entries')}</Link>}>
            <EntryList entries={rows} partners={partners} today={todayIn()} />
          </Part>
        </div>
        <div className="space-y-10">
          <Part title="Partner balances" aside={<Link href="/partners" className="link text-sm">Partners</Link>}>
            {partners.length ? <Balances partners={partners} balances={m.balances} /> : <p className="text-faint">No partners added yet.</p>}
          </Part>
          <Part title="Proof" aside={open > 0 && <Link href="/money/receipts" className="link text-sm">See what is missing</Link>}>
            <ProofBar proof={m.proof} />
          </Part>
          <Part title="Where it went">
            {m.categories.length ? (
              <BarList color="var(--out)" items={m.categories.map((c) => ({ name: c.name, value: c.amount, label: rupees(c.amount), detail: plural(c.count, 'entry', 'entries'), href: `/money/log?category=${encodeURIComponent(c.name)}` }))} />
            ) : <p className="text-faint">Nothing spent yet.</p>}
          </Part>
          <Part title="In the bank account">
            <p className="num font-head text-2xl font-semibold tracking-[-0.02em] text-text">{rupees(m.bank)}</p>
            {m.bank === 0 && <p className="mt-1">No money has moved through a WebFarm bank account yet.</p>}
          </Part>
        </div>
      </div>
    </Page>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Calculator } from 'lucide-react';
import { partnerColor, ShareBar } from '@/components/charts/money';
import { BalanceLine, balanceScale, balanceWords } from '@/components/money/balances';
import { MoneyTabs } from '@/components/money/tabs';
import { DecisionCard } from '@/components/partners/decision';
import { AddPartner, AskPartners, EditShares } from '@/components/partners/tools';
import { Empty, Page, Part } from '@/components/shell/page';
import { todayIn } from '@/lib/dates';
import { percentLabel, rupees } from '@/lib/money';
import { can } from '@/server/actor';
import { moneySummary } from '@/server/money';
import { listDecisions, listPartners } from '@/server/partners';
import { withUser } from '@/server/session';
import { actorOf } from '@/server/users';

export const metadata: Metadata = { title: 'Partners' };

export default async function PartnersPage() {
  const [user, [partners, m, decisions]] = await withUser(() => Promise.all([listPartners(), moneySummary(), listDecisions()]));
  const owner = can(actorOf(user), 'shares');
  const today = todayIn();
  const owed = partners.reduce((n, p) => n + Math.max(0, m.balances[p.id] ?? 0), 0);
  const scale = balanceScale(partners, m.balances);
  const sharing = partners.filter((p) => p.share_bp > 0);

  if (!partners.length) {
    return (
      <Page before="Partners" title="No partners added yet.">
        <Empty title="Add the people who share the profit" action={owner && <AddPartner className="btn btn-main" />}>Then every bill can say who paid it, and the panel keeps count of what WebFarm owes each of them.</Empty>
      </Page>
    );
  }
  return (
    <Page
      before="Partners" title={owed ? `WebFarm has ${rupees(owed)} to pay back to its partners.` : 'WebFarm owes its partners nothing right now.'}
      actions={<><AskPartners className="btn btn-main" /><Link href="/partners/planner" className="btn"><Calculator /> Plan a project&rsquo;s profit</Link></>}
      band={sharing.length > 0 && (
        <figure className="max-w-4xl" style={{ colorScheme: 'dark' }}>
          <figcaption className="mb-2 text-sm font-medium text-on-ink-2">How profit is shared</figcaption>
          <ShareBar partners={partners.map((p) => ({ id: p.id, name: p.name, share_bp: p.share_bp }))} />
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5">
            {partners.map((p, i) => p.share_bp > 0 && <li key={p.id} className="key !text-on-ink-2" style={{ '--k': partnerColor(i) } as React.CSSProperties}>{p.name} <b className="num !text-white">{percentLabel(p.share_bp)}</b></li>)}
          </ul>
        </figure>
      )}
    >
      <MoneyTabs here="/partners" />
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Part title="Partner balances" aside={owner && <span className="flex"><EditShares partners={partners} /><AddPartner /></span>}>
          <ul className="board rows">
            {partners.map((p) => {
              const n = m.balances[p.id] ?? 0;
              const paid = m.capital[p.id] ?? 0;
              return (
                <li key={p.id} className="px-4 py-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="min-w-0"><span className="block font-semibold text-text">{p.name}</span>{p.full_name !== p.name && <span className="block truncate text-[0.8125rem] text-faint">{p.full_name}</span>}</span>
                    <span className="text-right text-sm"><b className="num block text-base">{rupees(Math.abs(n))}</b>{balanceWords(n)}</span>
                  </div>
                  {n !== 0 && <div className="mt-2.5"><BalanceLine name={p.name} amount={n} {...scale} /></div>}
                  <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[0.8125rem] text-faint">
                    <span>{p.capital_paise ? `Capital ${rupees(p.capital_paise)} agreed, ${paid >= p.capital_paise ? 'paid in full' : paid > 0 ? `${rupees(paid)} paid` : 'not paid yet'}` : paid ? `Capital ${rupees(paid)} paid` : 'No capital agreed'}</span>
                    <Link href={`/money/log?partner=${encodeURIComponent(p.id)}`} className="link">Their entries</Link>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="hint mt-3">Bills a partner paid for WebFarm are paid back at the exact cost once client money comes in. There is never any interest.</p>
        </Part>

        <Part title="Questions for the partners" id="decisions">
          {decisions.length ? (
            <div className="space-y-4">{decisions.map((d) => <DecisionCard key={d.id} d={d} partners={partners} me={user.partner_id} owner={owner} today={today} />)}</div>
          ) : (
            <Empty title="Nothing to decide" action={<AskPartners />}>Ask a question here and each partner can answer yes or no from their own login. The panel counts the answers by profit share.</Empty>
          )}
        </Part>
      </div>
    </Page>
  );
}

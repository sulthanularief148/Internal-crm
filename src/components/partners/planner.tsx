'use client';

import { useState } from 'react';
import { Pieces } from '@/components/charts/money';
import { Choose, Money, Text } from '@/components/ui/form';
import { percentLabel, plainRupees, rupees, toBasisPoints, toPaise } from '@/lib/money';
import { planProject } from '@/lib/planner';

interface P { id: string; name: string; share_bp: number }

/** Shows who gets what from one project while the numbers are typed. */
export function Planner({ partners, loss, fees }: { partners: P[]; loss: number; fees: { work: string; bring: string; worker: string | null; bringer: string | null } }) {
  const [price, setPrice] = useState('50000');
  const [bills, setBills] = useState('5000');
  const [work, setWork] = useState(fees.work);
  const [bring, setBring] = useState(fees.bring);
  const [worker, setWorker] = useState(fees.worker ?? partners[0]?.id ?? '');
  const [bringer, setBringer] = useState(fees.bringer ?? partners[0]?.id ?? '');
  const [cover, setCover] = useState(loss > 0);
  const [old, setOld] = useState(plainRupees(loss));

  const input = {
    price: toPaise(price) ?? 0, bills: toPaise(bills) ?? 0, work_bp: toBasisPoints(work) ?? 0, bring_bp: toBasisPoints(bring) ?? 0, loss: cover ? (toPaise(old) ?? 0) : 0,
    partners: partners.map((p) => ({ id: p.id, share_bp: p.share_bp })),
  };
  const plan = planProject(input);
  const over = input.work_bp + input.bring_bp > 10_000;
  const name = (id: string) => partners.find((p) => p.id === id)?.name ?? 'Nobody yet';
  const pieces = [
    { name: 'Bills for this project', amount: plan.bills, color: 'var(--out)' },
    { name: `Work, ${name(worker)}`, amount: plan.work_fee, color: 'var(--s4)' },
    { name: `Bringing the client, ${name(bringer)}`, amount: plan.bring_fee, color: 'var(--s2)' },
    { name: 'Covers earlier losses', amount: plan.loss_covered, color: 'var(--warn)' },
    { name: 'Shared by the partners', amount: plan.to_share, color: 'var(--good)' },
  ];
  const each = plan.splits
    .map((s) => ({ ...s, name: name(s.id), fee: (s.id === worker ? plan.work_fee : 0) + (s.id === bringer ? plan.bring_fee : 0) }))
    .map((s) => ({ ...s, total: s.amount + s.fee }));
  const people = partners.map((p) => ({ value: p.id, label: p.name }));

  return (
    <div className="grid grid-cols-1 items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        <Money name="price" label="The client pays" big defaultValue={price} onValue={setPrice} />
        <Money name="bills" label="Bills for this project" defaultValue={bills} onValue={setBills} hint="Domain, hosting, paid tools and anything else bought only for it." />
        <fieldset className="space-y-4 rounded-2xl bg-soft p-4">
          <legend className="sr-only">Fees</legend>
          <div className="grid grid-cols-[1fr_5.5rem] gap-3">
            <Choose name="worker" label="Who does the work" options={people} value={worker} onChange={setWorker} />
            <Text name="work" label="Fee in %" inputMode="decimal" className="num" value={work} onChange={(e) => setWork(e.target.value)} />
            <Choose name="bringer" label="Who brought the client" options={people} value={bringer} onChange={setBringer} />
            <Text name="bring" label="Fee in %" inputMode="decimal" className="num" value={bring} onChange={(e) => setBring(e.target.value)} />
          </div>
          <p className="hint !mt-2">Fees are taken from what is left after the bills.</p>
        </fieldset>
        <div>
          <label className="flex min-h-11 items-center gap-3 font-medium text-text">
            <input type="checkbox" checked={cover} onChange={(e) => setCover(e.target.checked)} className="h-5 w-5 accent-[#8800fa]" /> Cover earlier losses first
          </label>
          {cover && <Money name="old" label="Earlier losses" defaultValue={old} onValue={setOld} hint={loss > 0 ? 'Taken from Money, as it stands today.' : undefined} />}
        </div>
      </form>

      <div className="space-y-8" aria-live="polite">
        {over && <p className="note note-bad">The two fees together are more than 100%.</p>}
        {plan.left < 0 ? (
          <p className="note note-bad">The bills are {rupees(-plan.left)} more than the price, so this project would lose money.</p>
        ) : (
          <>
            <section>
              <h2 className="mb-3">Where the {rupees(plan.price)} goes</h2>
              {plan.price > 0 && <Pieces pieces={pieces} total={plan.price} label="Where the money goes" />}
              <dl className="mt-4 space-y-2.5">
                {pieces.filter((p) => p.amount > 0).map((p) => (
                  <div key={p.name} className="flex items-baseline justify-between gap-4">
                    <dt className="key !text-[0.9375rem]" style={{ '--k': p.color } as React.CSSProperties}>{p.name}</dt>
                    <dd className="num font-semibold text-text">{rupees(p.amount)}</dd>
                  </div>
                ))}
              </dl>
              {plan.loss_left > 0 && <p className="note note-warn mt-4">{rupees(plan.loss_left)} of earlier losses would still be open after this project, so there is no profit to share yet.</p>}
            </section>
            <section>
              <h2 className="mb-3">What each partner gets</h2>
              <ul className="board rows">
                {each.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-4 px-4 py-3">
                    <span className="min-w-0">
                      <span className="block font-semibold text-text">{s.name}</span>
                      <span className="mt-0.5 block text-[0.8125rem] text-faint">{[s.fee > 0 && `${rupees(s.fee)} in fees`, `${rupees(s.amount)} as ${percentLabel(s.share_bp)} of the profit`].filter(Boolean).join(', ')}</span>
                    </span>
                    <span className="num flex-none font-head text-lg font-semibold text-text">{rupees(s.total)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

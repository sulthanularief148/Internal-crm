import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ArrowLeft, Camera, Plus } from 'lucide-react';
import type { EntryValues } from '@/components/forms/entry-form';
import { EmptySlip, Slip } from '@/components/files/slip';
import { History } from '@/components/history';
import { movement, slipFiles } from '@/components/money/entry-list';
import { CancelEntry, EditEntry, RestoreEntry, TakeOff } from '@/components/money/entry-tools';
import { AddOther } from '@/components/money/add-other';
import { Page, Part } from '@/components/shell/page';
import { agoLabel, longDayLabel, todayIn } from '@/lib/dates';
import { KIND_LABEL, partiesOf, PROOF_LABEL, proofState } from '@/lib/ledger';
import { plainRupees, rupees } from '@/lib/money';
import { historyOf } from '@/server/activity';
import { can } from '@/server/actor';
import { getEntry } from '@/server/money';
import { listPartners } from '@/server/partners';
import { projectChoices } from '@/server/projects';
import { withUser } from '@/server/session';
import { actorOf } from '@/server/users';

type Props = { params: Promise<{ no: string }> };
const load = cache(getEntry);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { no } = await params;
  const [, e] = await withUser(() => load(no));
  return { title: e?.what ?? 'Money entry' };
}

export default async function EntryPage({ params }: Props) {
  const { no } = await params;
  const [user, [e, partners, projects]] = await withUser(() => Promise.all([load(no), listPartners(), projectChoices()]));
  if (!e) notFound();
  const history = await historyOf('entry', e.id);
  const today = todayIn();
  const project = projects.find((p) => p.id === e.project_id);
  const files = slipFiles(e);
  const bills = files.filter((f) => f.role === 'bill');
  const pays = files.filter((f) => f.role === 'payment');
  const others = files.filter((f) => f.role === 'other');
  const state = proofState(e.bill_proof, e.pay_proof);
  const { from, to } = partiesOf(e.kind, e.debit, e.credit);
  const values: EntryValues = {
    id: e.id, kind: e.kind, what: e.what, amount: plainRupees(e.amount), from, to, on_date: e.on_date, date_note: e.date_note, tax: e.tax === null ? '' : plainRupees(e.tax), category: e.category,
    supplier: e.supplier, project_id: e.project_id, ref: e.ref, bill_proof: e.bill_proof, pay_proof: e.pay_proof, proof_needed: e.proof_needed, proof_from: e.proof_from, note: e.note,
  };
  const facts: [string, React.ReactNode][] = [
    ['Kind', KIND_LABEL[e.kind]],
    ['Date', e.on_date ? `${longDayLabel(e.on_date)} ${e.on_date.slice(0, 4)}` : (e.date_note ?? 'Not known')],
    ['Who', movement(e, partners)],
    ['Category', e.kind === 'cost' && e.category && <Link href={`/money/log?category=${encodeURIComponent(e.category)}`} className="link">{e.category}</Link>],
    ['Shop or company', e.supplier],
    ['Project', project && <Link href={`/projects/${project.id}`} className="link">{project.name}</Link>],
    ['Bill or payment number', e.ref],
    ['GST in the bill', e.tax !== null && rupees(e.tax)],
  ];
  const show = files.map((f, i) => ({ f, i }));
  // A cancelled entry stays as it was, so nothing asks for its proof.
  const open = !e.cancelled_at;
  const paper = (role: 'bill' | 'payment', label: string, list: typeof files, value: typeof e.bill_proof) => (
    <figure>
      <figcaption className="mb-2 flex min-h-8 items-center justify-between gap-2 text-sm font-semibold text-text">{label}{value === 'part' && <span className="chip chip-warn">Part of it</span>}</figcaption>
      {list.length ? (
        <div className="space-y-3">
          {list.map((f) => (
            <div key={f.id}>
              <Slip files={files} at={show.find((x) => x.f === f)!.i} big sharp />
              <div className="mt-1.5 flex items-start justify-between gap-2 text-[0.8125rem] text-faint">
                <span className="pt-1.5">{f.title}{f.is_copy ? ', typed copy' : ''}</span>
                {open && can(actorOf(user), 'remove') && <TakeOff entry={e.id} file={f.id} title={f.title} />}
              </div>
            </div>
          ))}
        </div>
      ) : value === 'na' || !open ? (
        <div className="slip-none flex aspect-[3/4] items-center justify-center rounded-[4px] p-4 text-center text-sm text-faint">{value === 'na' ? 'Not needed here' : 'No photo'}</div>
      ) : value === 'yes' ? (
        <EmptySlip entry={e.id} what={e.what} role={role} big><Camera className="h-6 w-6" /><span className="px-3 text-center text-sm">Marked as kept. Add the photo</span></EmptySlip>
      ) : (
        <EmptySlip entry={e.id} what={e.what} role={role} big><Camera className="h-6 w-6" /><span className="text-sm font-semibold">{role === 'bill' ? 'Add the bill' : 'Add the proof'}</span></EmptySlip>
      )}
    </figure>
  );

  return (
    <Page
      before={<Link href="/money/log" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-white"><ArrowLeft className="h-4 w-4" /> All entries</Link>}
      title={e.what}
      band={
        <div className="-mt-3 flex items-center justify-between gap-4">
          <p className="num font-head text-[2.25rem] font-semibold leading-none tracking-[-0.03em] text-white">{e.kind === 'client' && '+'}{rupees(e.amount)}</p>
          {open && <EditEntry entry={values} />}
        </div>
      }
    >
      {e.cancelled_at && (
        <div className="note note-warn mb-8 flex flex-wrap items-center justify-between gap-3">
          <span>Cancelled {agoLabel(e.cancelled_at)}{e.cancel_reason ? `: ${e.cancel_reason}` : ''}. It does not count in any total.</span>
          {can(actorOf(user), 'remove') && <RestoreEntry id={e.id} />}
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <Part title="Proof" aside={<span className={`chip ${state === 'complete' ? 'chip-good' : state === 'part' ? 'chip-warn' : 'chip-bad'}`}>{PROOF_LABEL[state]}</span>}>
            {open && (e.proof_needed || e.proof_from) && (
              <p className="note note-warn mb-5">{e.proof_needed ? <>Still needed: <b>{e.proof_needed}</b></> : 'Proof is still needed'}{e.proof_from ? `, from ${e.proof_from}` : ''}.</p>
            )}
            <div className="grid max-w-xl grid-cols-2 gap-4 sm:gap-6">
              {paper('bill', 'Bill', bills, e.bill_proof)}
              {paper('payment', 'Payment proof', pays, e.pay_proof)}
            </div>
            {others.length > 0 && <div className="mt-6 flex flex-wrap gap-3">{others.map((f) => <Slip key={f.id} files={files} at={show.find((x) => x.f === f)!.i} className="!h-24 !w-[72px]" />)}</div>}
            {open && <div className="mt-5"><AddOther entry={e.id} what={e.what}><Plus /> Add another file</AddOther></div>}
          </Part>
        </div>
        <div className="space-y-10">
          <Part title="Details">
            <dl className="board rows">
              {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-6 px-4 py-3"><dt className="flex-none text-faint">{k}</dt><dd className="min-w-0 text-right font-medium text-text">{v}</dd></div>)}
            </dl>
            {e.note && <p className="prose-text mt-4">{e.note}</p>}
          </Part>
          {history.length > 0 && <Part title="What happened"><History items={history} today={today} /></Part>}
          {open && can(actorOf(user), 'remove') && <CancelEntry id={e.id} what={e.what} />}
        </div>
      </div>
    </Page>
  );
}

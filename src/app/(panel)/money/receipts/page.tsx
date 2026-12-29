import type { Metadata } from 'next';
import Link from 'next/link';
import { FolderUp } from 'lucide-react';
import { EmptySlip, Slip } from '@/components/files/slip';
import type { FileView } from '@/components/files/bus';
import { AskFor } from '@/components/money/entry-tools';
import { MoneyTabs } from '@/components/money/tabs';
import { Tray } from '@/components/money/tray';
import { AddButton } from '@/components/shell/add-button';
import { Empty, Page, Part } from '@/components/shell/page';
import { shown, withQuery, type Query } from '@/lib/address';
import { dayLabel, todayIn } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { plural, sentence } from '@/lib/words';
import { can } from '@/server/actor';
import { listFiles, type FileInfo } from '@/server/files';
import { listEntries, type EntryWithFiles } from '@/server/money';
import { withUser } from '@/server/session';
import { actorOf } from '@/server/users';

export const metadata: Metadata = { title: 'Receipts' };

const view = (f: FileInfo): FileView => ({ id: f.id, title: f.title, mime: f.mime, variants: f.variants, detail: f.detail, source_url: f.source_url, is_copy: f.is_copy });
const open = (v: string) => v === 'no' || v === 'part';

/** What is missing, in words, when nobody wrote it down. */
function wanted(e: EntryWithFiles): string {
  if (e.proof_needed) return e.proof_needed;
  return open(e.bill_proof) && open(e.pay_proof) ? 'The bill and the payment screenshot' : open(e.bill_proof) ? 'The bill' : 'The payment screenshot';
}

export default async function ReceiptsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const limit = shown(q, 36, 200);
  const [user, [missing, loose, kept]] = await withUser(() => Promise.all([listEntries({ proof: 'needed', limit: 200 }), listFiles({ loose: true, limit: 60 }), listFiles({ limit })]));
  const today = todayIn();
  const worth = missing.rows.reduce((n, e) => n + e.amount, 0);
  const people = new Map<string, EntryWithFiles[]>();
  for (const e of missing.rows) people.set(e.proof_from ?? '', [...(people.get(e.proof_from ?? '') ?? []), e]);
  const groups = [...people].sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)));
  const all = kept.files.map(view);
  return (
    <Page
      before="Receipts" title={missing.total ? `${sentence(plural(missing.total, 'entry', 'entries'))} worth ${rupees(worth)} still ${missing.total === 1 ? 'needs' : 'need'} proof.` : kept.total ? 'Every entry has its proof.' : 'No receipts kept yet.'}
      actions={<AddButton kind="files"><FolderUp /> Keep a receipt</AddButton>}
    >
      <MoneyTabs here="/money/receipts" />
      <div className="space-y-12">
        {loose.files.length > 0 && (
          <Part title={`${sentence(plural(loose.total, 'photo'))} to match`}>
            <Tray
              files={loose.files.map(view)} mayRemove={can(actorOf(user), 'remove')}
              entries={missing.rows.map((e) => ({ id: e.id, what: e.what, amount: rupees(e.amount), date: e.on_date ? dayLabel(e.on_date, today) : 'Date not known', wants: open(e.bill_proof) ? 'bill' : 'payment' }))}
            />
          </Part>
        )}

        {groups.length > 0 && (
          <Part title="Still missing">
            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
              {groups.map(([name, list]) => (
                <section key={name} className="board">
                  <header className="flex min-h-14 flex-wrap items-center justify-between gap-2 px-4 py-2">
                    <h3>{name ? `From ${name}` : 'Nobody named yet'}</h3>
                    {name && <AskFor name={name} text={`Please send these for the WebFarm accounts:\n${list.map((e, i) => `${i + 1}. ${wanted(e)}: ${e.what}, ${rupees(e.amount)}${e.on_date ? `, ${dayLabel(e.on_date, today)}` : ''}`).join('\n')}`} />}
                  </header>
                  <ul>
                    {list.map((e) => (
                      <li key={e.id} className="flex items-center gap-3.5 border-t border-line px-4 py-2.5">
                        <EmptySlip entry={e.id} what={e.what} role={open(e.bill_proof) ? 'bill' : 'payment'} />
                        <span className="min-w-0 flex-1">
                          <Link href={`/money/${e.no}`} className="block truncate font-medium text-text hover:underline hover:underline-offset-3">{e.what}</Link>
                          <span className="block text-[0.8125rem] text-faint">{wanted(e)}</span>
                        </span>
                        <span className="num flex-none font-semibold text-text">{rupees(e.amount)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </Part>
        )}

        <Part title="All receipts">
          {kept.files.length ? (
            <>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {kept.files.map((f, i) => {
                  const use = f.uses.find((u) => u.target_type === 'entry' && u.no) ?? f.uses[0];
                  return (
                    <li key={f.id}>
                      <Slip files={all} at={i} big />
                      <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-text">{f.title}</p>
                      <p className="mt-0.5 text-[0.8125rem] text-faint">
                        {use?.no ? <Link href={`/money/${use.no}`} className="link">{rupees(use.amount ?? 0)}</Link> : use?.target_type === 'decision' ? <Link href="/partners#decisions" className="link">Partner approval</Link> : 'Not used'}
                        {f.uses.length > 1 && `, and ${f.uses.length - 1} more`}{f.is_copy ? ', typed copy' : ''}
                      </p>
                    </li>
                  );
                })}
              </ul>
              {kept.files.length < kept.total && <Link href={withQuery('/money/receipts', q, { show: limit + 36 })} scroll={false} className="btn mt-8">Show more, {kept.total - kept.files.length} left</Link>}
            </>
          ) : (
            <Empty title="Receipts you add to a bill show up here">Take a photo when you pay. The panel keeps the picture beside the entry, so the accountant can see both together.</Empty>
          )}
        </Part>
      </div>
    </Page>
  );
}

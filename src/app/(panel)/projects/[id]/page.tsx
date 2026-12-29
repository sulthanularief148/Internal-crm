import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ArrowLeft, Camera, HandCoins, Plus, Wallet } from 'lucide-react';
import { History } from '@/components/history';
import { EntryList } from '@/components/money/entry-list';
import { PaidBar, WhereItGoes } from '@/components/projects/project-money';
import { EditProject, RemoveProject } from '@/components/projects/tools';
import { AddButton } from '@/components/shell/add-button';
import { Empty, Page, Part } from '@/components/shell/page';
import { TaskRow } from '@/components/tasks/task-row';
import { longDayLabel, todayIn } from '@/lib/dates';
import { percentLabel, plainRupees, rupees } from '@/lib/money';
import { PROJECT_STATUS_LABEL, webLink } from '@/lib/sales';
import { historyOf } from '@/server/activity';
import { can } from '@/server/actor';
import { listEntries } from '@/server/money';
import { listPartners } from '@/server/partners';
import { getProject } from '@/server/projects';
import { withUser } from '@/server/session';
import { listTasks } from '@/server/tasks';
import { actorOf } from '@/server/users';

type Props = { params: Promise<{ id: string }> };
const load = cache(getProject);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [, p] = await withUser(() => load(id));
  return { title: p?.name ?? 'Project' };
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const [user, [p, partners, entries, tasks, history]] = await withUser(() => Promise.all([load(id), listPartners(), listEntries({ project: id, limit: 200 }), listTasks({ project: id }), historyOf('project', id)]));
  if (!p) notFound();
  const today = todayIn();
  const owner = can(actorOf(user), 'remove');
  const m = p.money;
  const name = (pid: string | null) => partners.find((x) => x.id === pid)?.name;
  const web = webLink(p.url);
  const pct = (bp: number) => (bp ? String(bp / 100) : '');
  const open = m.fee_due - m.fee_booked;
  const facts: [string, React.ReactNode][] = [
    ['Client', p.lead_id ? <Link key="l" href={`/pipeline/${p.lead_id}`} className="link">{p.client ?? 'Open in Pipeline'}</Link> : p.client],
    ['Website', web && <a key="w" href={web} target="_blank" rel="noopener" className="link break-all">{p.url!.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>],
    ['Started', p.started_on && longDayLabel(p.started_on)],
    ['Due', p.due_on && longDayLabel(p.due_on)],
    ['Does the work', name(p.worker_id) && `${name(p.worker_id)}${p.work_bp ? `, ${percentLabel(p.work_bp)} fee` : ''}`],
    ['Brought the client', name(p.bringer_id) && `${name(p.bringer_id)}${p.bring_bp ? `, ${percentLabel(p.bring_bp)} fee` : ''}`],
  ];
  return (
    <Page
      before={<Link href="/projects" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-white"><ArrowLeft className="h-4 w-4" /> Projects</Link>}
      title={p.name}
      band={
        <div className="-mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-on-ink-2">{[p.client, PROJECT_STATUS_LABEL[p.status].toLowerCase(), p.price_paise && `agreed price ${rupees(p.price_paise)}`].filter(Boolean).join(', ')}</p>
          <EditProject
            project={{
              id: p.id, name: p.name, client: p.client, status: p.status, lead_id: p.lead_id, price: p.price_paise === null ? '' : plainRupees(p.price_paise), worker_id: p.worker_id, bringer_id: p.bringer_id,
              work_fee: pct(p.work_bp), bring_fee: pct(p.bring_bp), url: p.url, started_on: p.started_on, due_on: p.due_on, notes: p.notes,
            }}
          />
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <Part
            title="Payments and bills"
            aside={
              <span className="flex flex-wrap gap-1.5">
                <AddButton kind="money" preset={{ project_id: p.id, kind: 'client', what: `Payment from ${p.client ?? p.name}` }} className="btn btn-sm"><HandCoins /> Client paid</AddButton>
                <AddButton kind="bill" preset={{ project_id: p.id }} className="btn btn-sm"><Camera /> Add a bill</AddButton>
              </span>
            }
          >
            {entries.rows.length ? <EntryList entries={entries.rows} partners={partners} today={today} /> : <Empty title="No money entries for this project yet">Add what the client pays and every bill that belongs to this project. The fees and what is left for WebFarm follow by themselves.</Empty>}
          </Part>
          <Part title="Tasks" aside={<AddButton kind="task" preset={{ project_id: p.id }} className="btn btn-quiet btn-sm"><Plus /> Add task</AddButton>}>
            {tasks.length ? <ul className="board rows">{tasks.map((t) => <TaskRow key={t.id} task={{ ...t, project_name: null }} today={today} />)}</ul> : <p className="text-faint">No tasks for this project.</p>}
          </Part>
        </div>
        <div className="space-y-10">
          <Part title="Paid so far"><PaidBar received={m.received} price={p.price_paise} /></Part>
          {(m.received > 0 || m.bills > 0) && (
            <Part title="Where it goes">
              <WhereItGoes m={m} />
              {m.webfarm < 0 && <p className="note note-warn mt-4">The bills are {rupees(-m.webfarm)} more than the client has paid so far.</p>}
              {m.fee_bp > 0 && open !== 0 && m.fee_due > 0 && (
                <div className="note mt-4">
                  <p>{open > 0 ? <>Fees of <b className="num">{rupees(m.fee_due)}</b> are earned{m.fee_booked ? <>, <b className="num">{rupees(m.fee_booked)}</b> written in the log</> : ', not written in the log yet'}.</> : <>The log has <b className="num">{rupees(-open)}</b> more in fees than this project earned.</>}</p>
                  {open > 0 && owner && p.worker_id && (
                    <AddButton kind="money" preset={{ kind: 'fee', project_id: p.id, what: `Fee for ${p.name}`, amount: plainRupees(open), to: `partner:${p.worker_id}` }} className="btn btn-sm btn-line mt-3"><Wallet /> Write the fee in the log</AddButton>
                  )}
                </div>
              )}
            </Part>
          )}
          <Part title="Details">
            <dl className="board rows">
              {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-6 px-4 py-3"><dt className="flex-none text-faint">{k}</dt><dd className="min-w-0 text-right font-medium text-text">{v}</dd></div>)}
            </dl>
            {p.notes && <p className="prose-text mt-4">{p.notes}</p>}
          </Part>
          {history.length > 0 && <Part title="What happened"><History items={history} today={today} /></Part>}
          {owner && !entries.total && <RemoveProject id={p.id} name={p.name} />}
        </div>
      </div>
    </Page>
  );
}

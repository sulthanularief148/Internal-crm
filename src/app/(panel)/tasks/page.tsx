import type { Metadata } from 'next';
import Link from 'next/link';
import { Empty, Page } from '@/components/shell/page';
import { NewTask, TaskBoard } from '@/components/tasks/task-board';
import { ClearFilters, Filter, SearchBox } from '@/components/ui/filters';
import { first, withQuery, type Query } from '@/lib/address';
import { todayIn } from '@/lib/dates';
import { andList, count, plural, sentence } from '@/lib/words';
import { can } from '@/server/actor';
import { withUser } from '@/server/session';
import { getTask, listTasks, taskChoices } from '@/server/tasks';
import { actorOf } from '@/server/users';

export const metadata: Metadata = { title: 'Tasks' };

const LISTS = [['', 'Team'], ['ca', 'For the accountant']] as const;

export default async function TasksPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const list = first(q, 'list') === 'ca' ? 'ca' : 'team';
  const closed = first(q, 'status') === 'closed';
  const opened = first(q, 'open');
  const [user, [open, shown, choices, one]] = await withUser(() =>
    Promise.all([
      listTasks({ list, status: 'open' }),
      listTasks({ list, status: closed ? 'closed' : 'open', q: first(q, 'q'), who: first(q, 'who'), agent: first(q, 'agent') }),
      taskChoices(),
      opened ? getTask(opened) : null,
    ]),
  );
  const today = todayIn();
  const late = open.filter((t) => t.status !== 'waiting' && t.due && t.due < today).length;
  const now = open.filter((t) => t.status !== 'waiting' && t.due === today).length;
  const waiting = open.filter((t) => t.status === 'waiting').length;
  const parts = [now && `${count(now)} for today`, late && `${count(late)} late`, waiting && `${count(waiting)} waiting for someone else`].filter(Boolean) as string[];
  const title = open.length ? `${sentence(list === 'ca' ? `${plural(open.length, 'question')} for the accountant` : plural(open.length, 'open task'))}${parts.length ? `: ${andList(parts)}` : ''}.` : list === 'ca' ? 'No open questions for the accountant.' : 'No open tasks.';
  const filtered = ['q', 'who', 'agent'].some((k) => first(q, k));
  // A link from the search can point at a task that this list would hide.
  const tasks = one && !one.deleted_at && !shown.some((t) => t.id === one.id) ? [one, ...shown] : shown;

  return (
    <Page before="Tasks" title={title} actions={<NewTask list={list} className="btn btn-main" />}>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <nav className="switch" aria-label="Which list">
          {LISTS.map(([v, label]) => <Link key={label} href={withQuery('/tasks', q, { list: v || null, open: null, who: null, agent: null })} aria-current={(v || 'team') === list ? 'true' : undefined}>{label}</Link>)}
        </nav>
        <SearchBox placeholder="Search tasks" className="w-full sm:w-64" />
        <div className="no-bar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
          {choices.people.length > 0 && <Filter name="who" label="Who does it" all="Anyone" options={choices.people} />}
          {choices.agents.length > 0 && <Filter name="agent" label="In charge" all="Every role" options={choices.agents} />}
          <Filter name="status" label="Status" all="Open" options={[{ value: 'closed', label: 'Finished' }]} />
          <ClearFilters names={['q', 'who', 'agent']} />
        </div>
      </div>
      {tasks.length ? (
        <TaskBoard key={opened} tasks={tasks} today={today} start={opened} mayRemove={can(actorOf(user), 'remove')} />
      ) : filtered ? (
        <Empty title="No task matches that" action={<Link href={withQuery('/tasks', q, { q: null, who: null, agent: null })} className="btn">Show all tasks</Link>} />
      ) : closed ? (
        <Empty title="Nothing finished yet">Tick a task when it is done, and it moves here.</Empty>
      ) : (
        <Empty title={list === 'ca' ? 'Write down what to ask the accountant' : 'Nothing to do'} action={<NewTask list={list} className="btn" />}>
          {list === 'ca' ? 'Questions about tax, GST or the LLP filings can wait here until the next call.' : 'Add the next thing someone has to do, with a day. It shows up on Today when it is due.'}
        </Empty>
      )}
    </Page>
  );
}

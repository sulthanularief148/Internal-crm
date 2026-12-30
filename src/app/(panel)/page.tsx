import type { Metadata } from 'next';
import Link from 'next/link';
import { FileQuestion, Newspaper, Plus, Vote } from 'lucide-react';
import { InOut } from '@/components/charts/money';
import { Meter } from '@/components/charts/simple';
import { ContactList } from '@/components/pipeline/contact-list';
import { Field } from '@/components/pipeline/field';
import { WhoAmI } from '@/components/settings/tools';
import { AddButton } from '@/components/shell/add-button';
import { FreshEvery } from '@/components/shell/fresh';
import { Empty, Page, Part } from '@/components/shell/page';
import { TaskRow } from '@/components/tasks/task-row';
import { Due } from '@/components/ui/due';
import { dueLabel, longDayLabel } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { andList, dayLine, plural, sentence } from '@/lib/words';
import { can } from '@/server/actor';
import { isEmptyPanel } from '@/server/importer';
import { withUser } from '@/server/session';
import { partnersWithoutLogin } from '@/server/users';
import { today as loadToday, type Today } from '@/server/today';

export const metadata: Metadata = { title: 'Today' };

function quiet(t: Today): string {
  const next = t.soon[0];
  if (!next) return 'Nothing is waiting today.';
  const when = dueLabel(next.next_date, t.day).text;
  return `Nothing is waiting today. Next is ${next.company}, ${when === 'Tomorrow' ? 'tomorrow' : `on ${when}`}.`;
}

export default async function TodayPage() {
  const [user, [t, empty]] = await withUser(() => Promise.all([loadToday(), isEmptyPanel()]));
  const mayChange = can(user, 'change');
  if (empty) return <FirstDay day={t.day} mayChange={mayChange} />;
  const couldBe = user.role === 'owner' && !user.partner_id ? await partnersWithoutLogin() : [];

  const old = t.due.filter((l) => l.next_date! < t.day).length;
  const mine = t.tasks.filter((x) => x.status !== 'waiting');
  const due = mine.filter((x) => x.due === t.day);
  const late = mine.filter((x) => x.due! < t.day);
  const tasks = [...due, ...late, ...mine.filter((x) => x.due! > t.day), ...t.tasks.filter((x) => x.status === 'waiting')];
  const m = t.money;
  const left = t.waiting;
  // Someone who just wrote to us comes before everyone else. The companies come in the order to work in.
  const [wrote, contacts] = [t.enquiries.slice(0, 3), t.due.slice(0, 8)];

  return (
    <Page
      before={longDayLabel(t.day)}
      title={dayLine({ enquiries: left.enquiries, companies: t.due.length - old, tasks: due.length }, { companies: old, tasks: late.length }) ?? quiet(t)}
      band={<Field marks={t.marks} today={t.day} href={(s) => `/pipeline?stage=${encodeURIComponent(s)}`} grow small closed={false} />}
    >
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          {couldBe.length > 0 && <WhoAmI partners={couldBe} />}
          <Part title="Contact today" aside={<Link href="/pipeline?due=today" className="link text-sm">Open in Pipeline</Link>}>
            {wrote.length + contacts.length ? (
              <ContactList enquiries={wrote} leads={contacts} today={t.day} />
            ) : (
              <Empty title="No one to contact today" action={<AddButton kind="touch" className="btn">Log a call</AddButton>}>
                A company shows up here on the day of its next step.
              </Empty>
            )}
            {(left.enquiries > wrote.length || t.due.length > contacts.length) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {left.enquiries > wrote.length && <Link href="/enquiries?status=New" className="btn">Show all {left.enquiries} new enquiries</Link>}
                {t.due.length > contacts.length && <Link href="/pipeline?due=today" className="btn">Show all {t.due.length} companies</Link>}
              </div>
            )}
          </Part>

          <Part title="Tasks" aside={<Link href="/tasks" className="link text-sm">All tasks</Link>}>
            {tasks.length ? (
              <ul className="board rows">{tasks.slice(0, 7).map((x) => <TaskRow key={x.id} task={x} today={t.day} />)}</ul>
            ) : (
              <Empty title="No tasks due this week" action={<AddButton kind="task" className="btn"><Plus /> New task</AddButton>} />
            )}
          </Part>

          {t.soon.length > 0 && (
            <Part title="Coming up">
              <ul className="board rows">
                {t.soon.slice(0, 6).map((l) => (
                  <li key={l.id}>
                    <Link href={`/pipeline/${l.id}`} className="row row-link">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-text">{l.company}</span>
                        <span className="block truncate text-sm">{l.next_step}</span>
                      </span>
                      <Due day={l.next_date} time={l.next_time} today={t.day} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Part>
          )}
        </div>

        <div className="space-y-10">
          <Part title="Money" aside={<Link href="/money" className="link text-sm">Open Money</Link>}>
            <InOut received={m.received} spent={m.spent} />
            <p className="mt-4">
              {m.result < 0 ? <>WebFarm needs to earn <b className="num">{rupees(-m.result)}</b> more before there is profit to share.</> : m.result > 0 ? <>There is <b className="num">{rupees(m.result)}</b> left after all costs.</> : 'Money in and money out are equal.'}
            </p>
          </Part>

          <Part title="This week" aside={<Link href="/weekly" className="link text-sm">Weekly numbers</Link>}>
            <div className="space-y-4">
              <Meter label="Contacts" value={t.week.touches} target={t.targets.touches} />
              <Meter label="Conversations" value={t.week.conversations} target={t.targets.conversations} />
              <Meter label="Meetings" value={t.week.meetings} target={t.targets.meetings} />
              <Meter label="Proposals" value={t.week.proposals} target={t.targets.proposals} />
            </div>
          </Part>

          {(left.drafts > 0 || left.proof > 0 || left.votes.length > 0) && (
            <Part title={mayChange ? 'Waiting for you' : 'Still open'}>
              <ul className="board rows">
                {left.drafts > 0 && <Wait href="/blog" icon={<Newspaper />} text={`${sentence(plural(left.drafts, 'article'))} ready to check and publish`} />}
                {left.proof > 0 && <Wait href="/money/receipts" icon={<FileQuestion />} text={`${sentence(plural(left.proof, 'money entry', 'money entries'))} without full proof`} detail={`Worth ${rupees(left.proof_paise)}`} />}
                {left.votes.map((v) => <Wait key={v.id} href="/partners#decisions" icon={<Vote />} text={v.title} detail={`Waiting for ${andList(v.names)}`} />)}
              </ul>
            </Part>
          )}
        </div>
      </div>
    </Page>
  );
}

function Wait({ href, icon, text, detail }: { href: string; icon: React.ReactNode; text: string; detail?: string }) {
  return (
    <li>
      <Link href={href} className="row row-link">
        <span className="flex-none text-violet-text [&>svg]:h-5 [&>svg]:w-5" aria-hidden="true">{icon}</span>
        <span className="min-w-0">
          <span className="block font-medium text-text">{text}</span>
          {detail && <span className="block text-sm">{detail}</span>}
        </span>
      </Link>
    </li>
  );
}

function FirstDay({ day, mayChange }: { day: string; mayChange: boolean }) {
  return (
    <Page before={longDayLabel(day)} title={mayChange ? 'The panel is ready and empty. Start with one of these.' : 'The panel is ready and still empty.'}>
      {mayChange && (
        <div className="mb-6 grid max-w-3xl gap-3 sm:grid-cols-2">
          <AddButton kind="lead" className="btn btn-main">Add the first company</AddButton>
          <AddButton kind="bill" className="btn">Add a bill</AddButton>
          <AddButton kind="task" className="btn">Add a task</AddButton>
          <Link href="/settings#claude" className="btn">Connect Claude</Link>
        </div>
      )}
      <p className="max-w-[60ch]">If your records are being moved from the sheet, they appear here on their own when that is done.</p>
      <FreshEvery seconds={8} />
    </Page>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ArrowLeft, Globe, Mail, MapPin, NotebookPen, Phone, Plus, User } from 'lucide-react';
import { RuleNote } from '@/components/forms/parts';
import { History } from '@/components/history';
import { LogButton } from '@/components/pipeline/lead-actions';
import { BringBack, EditLead, RemoveLead } from '@/components/pipeline/lead-tools';
import { NextStep } from '@/components/pipeline/next-step';
import { StageSteps } from '@/components/pipeline/stage-steps';
import { AddButton } from '@/components/shell/add-button';
import { Empty, Page, Part } from '@/components/shell/page';
import { TaskRow } from '@/components/tasks/task-row';
import { agoLabel, dayLabel, todayIn } from '@/lib/dates';
import { isOpenStage, phoneLinks, PROJECT_STATUS_LABEL, webLink } from '@/lib/sales';
import { historyOf } from '@/server/activity';
import { can } from '@/server/actor';
import { getLead, leadChoices } from '@/server/leads';
import { projectsOfLead } from '@/server/projects';
import { withUser } from '@/server/session';
import { listTasks } from '@/server/tasks';
import { actorOf } from '@/server/users';

type Props = { params: Promise<{ id: string }> };
const load = cache(getLead);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [, lead] = await withUser(() => load(id));
  return { title: lead?.company ?? 'Company' };
}

export default async function LeadPage({ params }: Props) {
  const { id } = await params;
  const [user, [lead, history, tasks, choices, projects]] = await withUser(() => Promise.all([load(id), historyOf('lead', id), listTasks({ lead: id }), leadChoices(), projectsOfLead(id)]));
  if (!lead) notFound();
  const today = todayIn();
  const place = [lead.segment, lead.city].filter(Boolean).join(', ');
  const phones = phoneLinks(lead.phone);
  const web = webLink(lead.website);
  const mailOk = lead.contact_rule === 'ok' || lead.contact_rule === 'no_chase';
  const open = isOpenStage(lead.stage);
  const facts = [['What we noticed', lead.noticed], ['What to offer', lead.offer], ['Notes', lead.notes]].filter((f): f is [string, string] => !!f[1]);

  return (
    <Page
      before={<Link href="/pipeline" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-white"><ArrowLeft className="h-4 w-4" /> Pipeline</Link>}
      title={lead.company}
      band={
        <>
          <p className="-mt-3 mb-5 text-on-ink-2">
            {[place, lead.owner && `looked after by ${lead.owner}`, lead.last_touch ? `last contact ${dayLabel(lead.last_touch, today)}` : 'never contacted'].filter(Boolean).join('. ').replace(/\. l/g, ', l').replace(/\. n/g, ', n')}
          </p>
          {!lead.deleted_at && <StageSteps id={lead.id} stage={lead.stage} />}
        </>
      }
    >
      {lead.deleted_at && (
        <div className="note note-warn mb-6 flex flex-wrap items-center justify-between gap-3">
          This company was removed {agoLabel(lead.deleted_at)}.{can(actorOf(user), 'remove') && <BringBack id={lead.id} />}
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <div>
            {!lead.deleted_at && (open || lead.next_step ? <NextStep lead={lead} today={today} /> : lead.stage === 'Won' && !projects.length ? (
              <Empty title="They are a client now" action={<AddButton kind="project" preset={{ client: lead.company, lead_id: lead.id }}><Plus /> Start their project</AddButton>}>
                A project keeps the price, the payments and the partner fees in one place.
              </Empty>
            ) : null)}
            <RuleNote rule={lead.contact_rule} why={lead.rule_note} />
          </div>

          {projects.length > 0 && (
            <Part title={projects.length > 1 ? 'Projects' : 'Project'}>
              <ul className="board rows">
                {projects.map((p) => <li key={p.id}><Link href={`/projects/${p.id}`} className="row row-link"><span className="min-w-0 flex-1 truncate font-medium text-text">{p.name}</span><span className="chip">{PROJECT_STATUS_LABEL[p.status]}</span></Link></li>)}
              </ul>
            </Part>
          )}

          <Part title="Tasks" aside={<AddButton kind="task" preset={{ lead_id: lead.id }} className="btn btn-quiet btn-sm"><Plus /> Add task</AddButton>}>
            {tasks.length ? <ul className="board rows">{tasks.map((t) => <TaskRow key={t.id} task={{ ...t, lead_name: null }} today={today} />)}</ul> : <p className="text-faint">No tasks for this company.</p>}
          </Part>

          <Part title="What happened" aside={<LogButton lead={lead} kind="note" className="btn btn-quiet btn-sm"><NotebookPen /> Add a note</LogButton>}>
            {history.length ? <History items={history} today={today} /> : <p className="text-faint">Nothing written yet. Log the first call or message, and it shows here.</p>}
          </Part>
        </div>

        <div className="space-y-10">
          <Part title="Details" aside={<EditLead lead={lead} choices={choices} />}>
            <ul className="board rows">
              {lead.contact_name && <Fact icon={<User />}>{lead.contact_name}</Fact>}
              {phones.length ? phones.map((p) => <Fact key={p.tel} icon={<Phone />}><a href={p.tel} className="link num">{p.label}</a>{p.wa && <a href={p.wa} target="_blank" rel="noopener" className="link ml-4 text-sm">WhatsApp</a>}</Fact>) : lead.phone ? <Fact icon={<Phone />}>{lead.phone}</Fact> : null}
              {lead.email && <Fact icon={<Mail />}>{mailOk ? <a href={`mailto:${lead.email}`} className="link break-all">{lead.email}</a> : <span className="break-all">{lead.email}</span>}</Fact>}
              {lead.website && <Fact icon={<Globe />}>{web ? <a href={web} target="_blank" rel="noopener nofollow" className="link break-all">{lead.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a> : lead.website}</Fact>}
              {place && <Fact icon={<MapPin />}>{place}</Fact>}
              {!lead.contact_name && !lead.phone && !lead.email && !lead.website && !place && <li className="p-4 text-faint">No contact details yet.</li>}
            </ul>
            {lead.fit && (
              <p className="mt-4 flex items-center justify-between text-sm">
                <span>How well they fit</span>
                <span className="flex items-center gap-2"><span className="flex gap-1" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="stroke !h-4 !w-[3.5px]" style={{ color: n <= lead.fit! ? 'var(--violet)' : 'var(--line-2)' }} />)}</span><b className="num">{lead.fit} of 5</b></span>
              </p>
            )}
          </Part>

          {facts.length > 0 && (
            <dl className="space-y-5">
              {facts.map(([k, v]) => <div key={k}><dt className="font-head font-semibold text-text">{k}</dt><dd className="prose-text mt-1">{v}</dd></div>)}
            </dl>
          )}
          {lead.enquiry_id && <Link href={`/enquiries/${lead.enquiry_id}`} className="btn">Open their website enquiry</Link>}
          {!lead.deleted_at && can(actorOf(user), 'remove') && <RemoveLead id={lead.id} company={lead.company} />}
        </div>
      </div>
    </Page>
  );
}

function Fact({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3.5 px-4 py-3">
      <span className="mt-0.5 flex-none text-faint [&>svg]:h-[18px] [&>svg]:w-[18px]" aria-hidden="true">{icon}</span>
      <span className="min-w-0 text-text">{children}</span>
    </li>
  );
}

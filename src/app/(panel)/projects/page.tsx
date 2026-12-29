import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { PaidBar } from '@/components/projects/project-money';
import { AddButton } from '@/components/shell/add-button';
import { Empty, Page, Part } from '@/components/shell/page';
import { Due } from '@/components/ui/due';
import { todayIn } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { PROJECT_STATUS_LABEL } from '@/lib/sales';
import { andList, plural, sentence } from '@/lib/words';
import { listPartners } from '@/server/partners';
import { listProjects, type ProjectWithMoney } from '@/server/projects';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'Projects' };

const TONE = { planned: '', active: 'chip-violet', delivered: 'chip-good', closed: '' } as const;

export default async function ProjectsPage() {
  const [, [projects, partners]] = await withUser(() => Promise.all([listProjects(), listPartners()]));
  const today = todayIn();
  const running = projects.filter((p) => p.status === 'active');
  const planned = projects.filter((p) => p.status === 'planned');
  const finished = projects.filter((p) => p.status === 'delivered' || p.status === 'closed');
  const toCome = projects.filter((p) => p.status !== 'closed').reduce((n, p) => n + Math.max(0, (p.price_paise ?? 0) - p.money.received), 0);
  const words = [running.length && `${plural(running.length, 'project')} running`, planned.length && `${planned.length === projects.length ? plural(planned.length, 'project') : plural(planned.length, '', '').trim()} planned`].filter(Boolean) as string[];
  const title = !projects.length ? 'No projects yet.' : `${words.length ? sentence(andList(words)) : 'No project is running'}${toCome ? `, with ${rupees(toCome)} still to come from clients.` : '.'}`;
  const name = (id: string | null) => partners.find((p) => p.id === id)?.name;

  const list = (items: ProjectWithMoney[]) => (
    <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {items.map((p) => (
        <li key={p.id} className="board relative flex flex-col gap-4 p-4 hover:border-line-2 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3><Link href={`/projects/${p.id}`} className="after:absolute after:inset-0">{p.name}</Link></h3>
              <p className="text-sm text-faint">{[p.client, name(p.worker_id) && `done by ${name(p.worker_id)}`].filter(Boolean).join(', ') || 'No client named yet'}</p>
            </div>
            <span className={`chip flex-none ${TONE[p.status]}`}>{PROJECT_STATUS_LABEL[p.status]}</span>
          </div>
          <PaidBar received={p.money.received} price={p.price_paise} />
          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
            {p.money.received > 0 || p.money.bills > 0 ? <span>{p.money.webfarm >= 0 ? <><b className="num">{rupees(p.money.webfarm)}</b> left for WebFarm</> : <><b className="num">{rupees(-p.money.webfarm)}</b> spent before any payment</>}</span> : <span className="text-faint">No money entries yet</span>}
            {p.due_on && (p.status === 'active' || p.status === 'planned') && <Due day={p.due_on} today={today} />}
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <Page before="Projects" title={title} actions={<AddButton kind="project"><Plus /> New project</AddButton>}>
      {!projects.length && <Empty title="A project keeps one client's work together" action={<AddButton kind="project"><Plus /> New project</AddButton>}>Its price, payments, bills, partner fees and tasks. Add one when a client says yes.</Empty>}
      <div className="space-y-10">
        {running.length + planned.length > 0 && list([...running, ...planned])}
        {finished.length > 0 && <Part title="Finished">{list(finished)}</Part>}
      </div>
    </Page>
  );
}

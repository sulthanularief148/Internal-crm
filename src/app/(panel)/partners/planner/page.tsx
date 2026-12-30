import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Planner } from '@/components/partners/planner';
import { Page } from '@/components/shell/page';
import { moneySummary } from '@/server/money';
import { listPartners } from '@/server/partners';
import { listProjects } from '@/server/projects';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'Plan a project’s profit' };

export default async function PlannerPage() {
  const [, [partners, m, projects]] = await withUser(() => Promise.all([listPartners(), moneySummary(), listProjects()]));
  // Starts with the fees of the last project that had any.
  const last = projects.find((p) => p.work_bp || p.bring_bp);
  return (
    <Page before={<Link href="/partners" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-on-frame"><ArrowLeft className="h-4 w-4" /> Partners</Link>} title="See who gets what before you agree a price.">
      <Planner partners={partners.filter((p) => p.active).map((p) => ({ id: p.id, name: p.name, share_bp: p.share_bp }))} loss={Math.max(0, -m.result)}
        fees={{ work: String((last?.work_bp ?? 0) / 100), bring: String((last?.bring_bp ?? 0) / 100), worker: last?.worker_id ?? null, bringer: last?.bringer_id ?? null }}
      />
    </Page>
  );
}

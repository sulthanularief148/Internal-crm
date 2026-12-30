import type { Choices } from '@/components/shell/choices';
import { query } from '@/server/db';
import { leadChoices } from '@/server/leads';
import { moneyChoices } from '@/server/money';
import { listPartners } from '@/server/partners';
import { projectChoices } from '@/server/projects';
import { currentUser } from '@/server/session';
import { taskChoices } from '@/server/tasks';

/** The names that forms offer, loaded the first time a form opens. */
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ message: 'Signed out' }, { status: 401 });
  const [partners, projects, money, lead, task, leads] = await Promise.all([
    listPartners(), projectChoices(), moneyChoices(), leadChoices(), taskChoices(),
    query<Choices['leads'][number]>('SELECT id, company, city, stage, contact_rule FROM wf_leads WHERE deleted_at IS NULL ORDER BY company'),
  ]);
  const body: Choices = {
    me: { id: user.id, name: user.name, role: user.role, partner_id: user.partner_id },
    partners: partners.filter((p) => p.active).map(({ id, name, share_bp }) => ({ id, name, share_bp })),
    projects, ...money, ...lead, ...task, leads,
  };
  return Response.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
}

import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { projectMoney, type ProjectMoney } from '@/lib/ledger';
import { percentLabel } from '@/lib/money';
import { PROJECT_STATUSES, PROJECT_STATUS_LABEL, type ProjectStatus } from '@/lib/sales';
import { can, changed, listWords, must, record, type Actor } from './actor';
import { assignments, newId, now, one, query, tx, type Param } from './db';
import { ledgerRows } from './money';
import { listPartners } from './partners';

export interface Project {
  id: string;
  name: string;
  client: string | null;
  status: ProjectStatus;
  lead_id: string | null;
  price_paise: number | null;
  worker_id: string | null;
  bringer_id: string | null;
  work_bp: number;
  bring_bp: number;
  url: string | null;
  started_on: string | null;
  due_on: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export type ProjectWithMoney = Project & { money: ProjectMoney };

const COLUMNS = `id, name, client, status, lead_id, price_paise, worker_id, bringer_id, work_bp, bring_bp, url, started_on, due_on, notes,
  created_at, updated_at, deleted_at`;

export async function listProjects(): Promise<ProjectWithMoney[]> {
  const [rows, book] = await Promise.all([
    query<Project>(
      `SELECT ${COLUMNS} FROM wf_projects WHERE deleted_at IS NULL
       ORDER BY FIELD(status, 'active', 'planned', 'delivered', 'closed'), started_on DESC, name`,
    ),
    ledgerRows(),
  ]);
  return rows.map((p) => ({ ...p, money: projectMoney(p.id, p, book) }));
}

/** Just the names, for menus. */
export function projectChoices(): Promise<{ id: string; name: string }[]> {
  return query(`SELECT id, name FROM wf_projects WHERE deleted_at IS NULL ORDER BY FIELD(status, 'active', 'planned', 'delivered', 'closed'), name`);
}

/** Projects that came out of one company in the pipeline. */
export function projectsOfLead(leadId: string): Promise<Pick<Project, 'id' | 'name' | 'status'>[]> {
  return query(`SELECT id, name, status FROM wf_projects WHERE lead_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`, [leadId]);
}

export async function getProject(id: string): Promise<ProjectWithMoney | null> {
  const p = await one<Project>(`SELECT ${COLUMNS} FROM wf_projects WHERE id = ?`, [id]);
  return p ? { ...p, money: projectMoney(p.id, p, await ledgerRows()) } : null;
}

async function needProject(id: string): Promise<Project> {
  const p = await one<Project>(`SELECT ${COLUMNS} FROM wf_projects WHERE id = ? AND deleted_at IS NULL`, [id]);
  if (!p) throw new PanelError('That project was not found', 404);
  return p;
}

function readProject(f: Fields) {
  return {
    name: f.text('name', { label: 'Project name', required: true, max: 200 }),
    client: f.text('client', { label: 'Client', max: 200 }),
    status: f.choice('status', PROJECT_STATUSES, { label: 'Status' }),
    lead_id: f.text('lead_id', { label: 'Company', max: 24 }),
    price_paise: f.money('price', { label: 'Agreed price' }),
    worker_id: f.text('worker_id', { label: 'Who does the work', max: 24 }),
    bringer_id: f.text('bringer_id', { label: 'Who brought the client', max: 24 }),
    work_bp: f.percent('work_fee', { label: 'Work fee' }),
    bring_bp: f.percent('bring_fee', { label: 'Client fee' }),
    url: f.link('url', { label: 'Website' }),
    started_on: f.day('started_on', { label: 'Start' }),
    due_on: f.day('due_on', { label: 'Due' }),
    notes: f.text('notes', { label: 'Notes', max: 20_000 }),
  };
}

/** Fees move money between partners, so they follow the rule for shares. */
async function checkPeople(actor: Actor, v: ReturnType<typeof readProject>, before: Partial<Project>): Promise<void> {
  const partners = await listPartners();
  const errors: Record<string, string> = {};
  for (const k of ['worker_id', 'bringer_id'] as const) {
    if (v[k] && !partners.some((p) => p.id === v[k])) errors[k] = 'Choose one of the partners';
  }
  const work = v.work_bp ?? before.work_bp ?? 0;
  const bring = v.bring_bp ?? before.bring_bp ?? 0;
  if (work + bring > 10_000) errors.bring_fee = 'The two fees together are more than 100%';
  if (Object.keys(errors).length) throw new PanelError(Object.values(errors)[0], 400, errors);
  const feesMove =
    (v.work_bp !== undefined && (v.work_bp ?? 0) !== (before.work_bp ?? 0)) ||
    (v.bring_bp !== undefined && (v.bring_bp ?? 0) !== (before.bring_bp ?? 0)) ||
    (v.worker_id !== undefined && v.worker_id !== (before.worker_id ?? null)) ||
    (v.bringer_id !== undefined && v.bringer_id !== (before.bringer_id ?? null));
  if (feesMove && !can(actor, 'shares')) throw new PanelError('Only the owner can set who earns a project fee', 403);
}

export async function createProject(actor: Actor, input: Fields): Promise<string> {
  const v = readProject(input);
  input.done();
  await checkPeople(actor, v, {});
  const id = newId('proj');
  const at = now();
  await tx(async (db) => {
    const set = assignments({
      ...v, id, status: v.status ?? 'active', work_bp: v.work_bp ?? 0, bring_bp: v.bring_bp ?? 0, created_at: at, updated_at: at,
    });
    await db.exec(`INSERT INTO wf_projects SET ${set.sql}`, set.params);
    await record(db, actor, { kind: 'added', target_type: 'project', target_id: id, summary: `Added the project ${v.name}` });
  });
  return id;
}

const WORDS: Record<string, string> = {
  name: 'name', client: 'client', lead_id: 'company', price_paise: 'price', worker_id: 'person who does the work', bringer_id: 'person who brought the client',
  work_bp: 'work fee', bring_bp: 'client fee', url: 'website', started_on: 'start date', due_on: 'due date', notes: 'notes',
};

export async function updateProject(actor: Actor, id: string, input: Fields): Promise<void> {
  const v = readProject(input);
  if (input.has('status') && !v.status) input.fail('status', 'Status is needed');
  input.done();
  const before = await needProject(id);
  await checkPeople(actor, v, before);
  const patch: Record<string, Param | undefined> = {
    ...v,
    status: v.status ?? undefined,
    work_bp: v.work_bp === undefined ? undefined : (v.work_bp ?? 0),
    bring_bp: v.bring_bp === undefined ? undefined : (v.bring_bp ?? 0),
  };
  const diff = changed(before, patch);
  if (!diff.length) return;
  await tx(async (db) => {
    const set = assignments({ ...patch, updated_at: now() });
    await db.exec(`UPDATE wf_projects SET ${set.sql} WHERE id = ?`, [...set.params, id]);
    if (diff.some((d) => d.field === 'status')) {
      await record(db, actor, {
        kind: 'status', result: v.status!, target_type: 'project', target_id: id, summary: `${before.name}: ${PROJECT_STATUS_LABEL[v.status!].toLowerCase()}`,
      });
    }
    const rest = diff.filter((d) => d.field !== 'status');
    if (rest.length) {
      const fee = rest.some((d) => d.field === 'work_bp' || d.field === 'bring_bp');
      await record(db, actor, {
        kind: 'edited', target_type: 'project', target_id: id,
        summary: fee
          ? `Changed the fee on ${before.name} to ${percentLabel((v.work_bp ?? before.work_bp) + (v.bring_bp ?? before.bring_bp))}`
          : `Changed the ${listWords(rest.map((d) => WORDS[d.field] ?? d.field))} of ${before.name}`,
        detail: rest,
      });
    }
  });
}

export async function removeProject(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  const p = await needProject(id);
  const used = await one<{ n: number }>('SELECT COUNT(*) n FROM wf_entries WHERE project_id = ? AND cancelled_at IS NULL', [id]);
  if (used!.n) throw new PanelError(`${p.name} has ${used!.n} money ${used!.n === 1 ? 'entry' : 'entries'}. Close the project instead, so the totals stay right`);
  await tx(async (db) => {
    await db.exec('UPDATE wf_projects SET deleted_at = ?, updated_at = ? WHERE id = ?', [now(), now(), id]);
    await record(db, actor, { kind: 'removed', target_type: 'project', target_id: id, summary: `Removed the project ${p.name}` });
  });
}

export async function restoreProject(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  await tx(async (db) => {
    const r = await db.exec('UPDATE wf_projects SET deleted_at = NULL, updated_at = ? WHERE id = ?', [now(), id]);
    if (!r.changed) throw new PanelError('That project was not found', 404);
    await record(db, actor, { kind: 'restored', target_type: 'project', target_id: id, summary: 'Brought back a project' });
  });
}

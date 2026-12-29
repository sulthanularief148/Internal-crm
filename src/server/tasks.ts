import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { addDays, todayIn } from '@/lib/dates';
import { TASK_STATUSES, TASK_STATUS_LABEL, type TaskStatus } from '@/lib/sales';
import { changed, listWords, must, record, type Actor } from './actor';
import { assignments, like, newId, now, one, query, tx, type Param } from './db';

/** "team" is the task board, "ca" the questions for the chartered accountant. */
export const TASK_LISTS = ['team', 'ca'] as const;
export type TaskList = (typeof TASK_LISTS)[number];

export interface Task {
  id: string;
  list: TaskList;
  title: string;
  agent: string | null;
  who: string | null;
  due: string | null;
  due_note: string | null;
  status: TaskStatus;
  status_note: string | null;
  result: string | null;
  lead_id: string | null;
  project_id: string | null;
  added_on: string;
  done_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  lead_name: string | null;
  project_name: string | null;
}

const SELECT = `SELECT t.id, t.list, t.title, t.agent, t.who, t.due, t.due_note, t.status, t.status_note, t.result, t.lead_id, t.project_id,
  t.added_on, t.done_at, t.created_at, t.updated_at, t.deleted_at, l.company lead_name, p.name project_name
  FROM wf_tasks t LEFT JOIN wf_leads l ON l.id = t.lead_id LEFT JOIN wf_projects p ON p.id = t.project_id`;

const OPEN = `t.status IN ('todo', 'doing', 'waiting')`;

export interface TaskFilter {
  q?: string;
  list?: string;
  status?: string;
  agent?: string;
  who?: string;
  lead?: string;
  project?: string;
  due?: string;
  limit?: number;
}

export async function listTasks(f: TaskFilter = {}): Promise<Task[]> {
  const parts = ['t.deleted_at IS NULL'];
  const params: Param[] = [];
  const add = (sql: string, ...p: Param[]) => {
    parts.push(sql);
    params.push(...p);
  };
  if (f.list) add('t.list = ?', f.list);
  if (f.status === 'open') add(OPEN);
  else if (f.status === 'closed') add(`t.status IN ('done', 'dropped')`);
  else if (f.status) {
    const wanted = f.status.split(',').filter((s) => (TASK_STATUSES as readonly string[]).includes(s));
    if (wanted.length) add(`t.status IN (${wanted.map(() => '?').join(', ')})`, ...wanted);
  }
  if (f.agent) add('t.agent = ?', f.agent);
  if (f.who) add('t.who LIKE ?', like(f.who));
  if (f.lead) add('t.lead_id = ?', f.lead);
  if (f.project) add('t.project_id = ?', f.project);
  if (f.due === 'today') add(`${OPEN} AND t.due <= ?`, todayIn());
  if (f.due === 'late') add(`${OPEN} AND t.due < ?`, todayIn());
  if (f.due === 'week') add(`${OPEN} AND t.due <= ?`, addDays(todayIn(), 7));
  for (const word of (f.q ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 5)) {
    add('(t.title LIKE ? OR t.agent LIKE ? OR t.who LIKE ? OR t.result LIKE ? OR t.status_note LIKE ?)', ...Array<string>(5).fill(like(word)));
  }
  const limit = Math.min(Math.max(1, f.limit ?? 200), 500);
  // Finished tasks show the newest first, open ones the most urgent first.
  return query<Task>(
    `${SELECT} WHERE ${parts.join(' AND ')}
     ORDER BY ${OPEN} DESC, t.done_at DESC, t.due IS NULL, t.due, t.added_on, t.id LIMIT ${limit}`,
    params,
  );
}

export async function getTask(id: string): Promise<Task | null> {
  return one<Task>(`${SELECT} WHERE t.id = ?`, [id]);
}

async function needTask(id: string): Promise<Task> {
  const t = await getTask(id);
  if (!t || t.deleted_at) throw new PanelError('That task was not found', 404);
  return t;
}

function readTask(f: Fields) {
  return {
    title: f.text('title', { label: 'Task', required: true, max: 5000 }),
    list: f.choice('list', TASK_LISTS, { label: 'List' }),
    agent: f.text('agent', { label: 'In charge', max: 120 }),
    who: f.text('who', { label: 'Who acts', max: 200 }),
    due: f.day('due', { label: 'Due' }),
    due_note: f.text('due_note', { label: 'Due note', max: 120 }),
    status: f.choice('status', TASK_STATUSES, { label: 'Status' }),
    status_note: f.text('status_note', { label: 'Status note' }),
    result: f.text('result', { label: 'Result', max: 10_000 }),
    lead_id: f.text('lead_id', { label: 'Company', max: 24 }),
    project_id: f.text('project_id', { label: 'Project', max: 24 }),
  };
}

const closed = (s: string) => s === 'done' || s === 'dropped';

export async function createTask(actor: Actor, input: Fields): Promise<string> {
  const v = readTask(input);
  input.done();
  const id = newId('task');
  const at = now();
  const status = v.status ?? 'todo';
  await tx(async (db) => {
    const set = assignments({
      ...v, id, list: v.list ?? 'team', status, added_on: todayIn(), done_at: closed(status) ? at : null, created_at: at, updated_at: at,
    });
    await db.exec(`INSERT INTO wf_tasks SET ${set.sql}`, set.params);
    await record(db, actor, { kind: 'added', target_type: 'task', target_id: id, summary: `Added the task: ${v.title}` });
  });
  return id;
}

const WORDS: Record<string, string> = {
  title: 'wording', list: 'list', agent: 'person in charge', who: 'who acts', due: 'due date', due_note: 'due note', status_note: 'status note',
  result: 'result', lead_id: 'company', project_id: 'project',
};

export async function updateTask(actor: Actor, id: string, input: Fields): Promise<void> {
  const v = readTask(input);
  if (input.has('status') && !v.status) input.fail('status', 'Status is needed');
  input.done();
  const before = await needTask(id);
  const patch: Record<string, Param | undefined> = { ...v, list: v.list ?? undefined, status: v.status ?? undefined };
  // A note such as "Waiting for the lawyer" belongs to the status it was written for.
  if (v.status && v.status !== before.status && !input.has('status_note')) patch.status_note = null;
  const diff = changed(before, patch);
  if (!diff.length) return;
  await tx(async (db) => {
    const status = diff.find((d) => d.field === 'status');
    const set = assignments({ ...patch, updated_at: now(), ...(status ? { done_at: closed(v.status!) ? now() : null } : {}) });
    await db.exec(`UPDATE wf_tasks SET ${set.sql} WHERE id = ?`, [...set.params, id]);
    const rest = diff.filter((d) => d.field !== 'status' && !(status && d.field === 'status_note'));
    if (status) {
      await record(db, actor, {
        kind: 'status', result: v.status!, target_type: 'task', target_id: id,
        summary: `${TASK_STATUS_LABEL[v.status!]}: ${before.title}`.slice(0, 500),
        detail: { from: before.status, to: v.status },
      });
    }
    if (rest.length) {
      await record(db, actor, {
        kind: 'edited', target_type: 'task', target_id: id,
        summary: `Changed the ${listWords(rest.map((d) => WORDS[d.field] ?? d.field))} of the task: ${before.title}`.slice(0, 500),
        detail: rest,
      });
    }
  });
}

export async function removeTask(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  const t = await needTask(id);
  await tx(async (db) => {
    await db.exec('UPDATE wf_tasks SET deleted_at = ?, updated_at = ? WHERE id = ?', [now(), now(), id]);
    await record(db, actor, { kind: 'removed', target_type: 'task', target_id: id, summary: `Removed the task: ${t.title}` });
  });
}

export async function restoreTask(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  await tx(async (db) => {
    const r = await db.exec('UPDATE wf_tasks SET deleted_at = NULL, updated_at = ? WHERE id = ?', [now(), id]);
    if (!r.changed) throw new PanelError('That task was not found', 404);
    await record(db, actor, { kind: 'restored', target_type: 'task', target_id: id, summary: 'Brought back a task' });
  });
}

/** Names already used, so the same person is not written two ways. */
export async function taskChoices(): Promise<{ agents: string[]; people: string[] }> {
  const rows = await query<{ agent: string | null; who: string | null }>('SELECT DISTINCT agent, who FROM wf_tasks WHERE deleted_at IS NULL');
  const uniq = (list: (string | null)[]) => [...new Set(list.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b));
  return { agents: uniq(rows.map((r) => r.agent)), people: uniq(rows.map((r) => r.who)) };
}

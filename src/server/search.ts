import 'server-only';
import { like, query, type Param } from './db';

export interface Hit {
  type: 'lead' | 'task' | 'entry' | 'project' | 'enquiry' | 'subscriber' | 'post';
  id: string;
  title: string;
  detail: string | null;
  href: string;
}

/** Looks through everything at once. Each word has to match somewhere. */
export async function search(text: string, limit = 8): Promise<Hit[]> {
  const words = text.trim().split(/\s+/).filter(Boolean).slice(0, 5);
  if (!words.length || text.trim().length < 2) return [];
  const n = Math.min(Math.max(1, limit), 25);

  const look = (columns: string[]) => {
    const params: Param[] = [];
    const sql = words
      .map((w) => {
        params.push(...columns.map(() => like(w)));
        return `(${columns.map((c) => `${c} LIKE ?`).join(' OR ')})`;
      })
      .join(' AND ');
    return { sql, params };
  };

  type Row = { id: string | number; title: string; detail: string | null };
  const run = (select: string, from: string, columns: string[], extra: string, order: string) => {
    const w = look(columns);
    return query<Row>(`SELECT ${select} FROM ${from} WHERE ${extra} AND ${w.sql} ORDER BY ${order} LIMIT ${n}`, w.params);
  };

  const [leads, entries, tasks, projects, enquiries, posts, people] = await Promise.all([
    run('id, company title, CONCAT_WS(\', \', stage, city) detail', 'wf_leads', ['company', 'contact_name', 'phone', 'email', 'city', 'segment', 'website'], 'deleted_at IS NULL', 'updated_at DESC'),
    run('no id, what title, CONCAT(\'₹\', FORMAT(amount / 100, 2)) detail', 'wf_entries', ['what', 'supplier', 'category', 'ref', 'note'], 'cancelled_at IS NULL', 'no DESC'),
    run('id, title, CONCAT_WS(\', \', agent, due) detail', 'wf_tasks', ['title', 'agent', 'who', 'result'], 'deleted_at IS NULL', 'updated_at DESC'),
    run('id, name title, client detail', 'wf_projects', ['name', 'client', 'notes'], 'deleted_at IS NULL', 'updated_at DESC'),
    run('id, COALESCE(NULLIF(company_name, \'\'), name) title, CONCAT_WS(\', \', name, service_required) detail', 'leads', ['name', 'company_name', 'email', 'phone', 'service_required', 'lead_id'], '1 = 1', 'created_at DESC'),
    run('id, title, category detail', 'blogs', ['title', 'summary'], '1 = 1', 'created_at DESC'),
    run('id, COALESCE(name, email) title, email detail', 'subscribers', ['name', 'email'], '1 = 1', 'created_at DESC'),
  ]);

  const hits = (type: Hit['type'], rows: Row[], href: (r: Row) => string): Hit[] =>
    rows.map((r) => ({ type, id: String(r.id), title: r.title.split('\n')[0].slice(0, 140), detail: r.detail, href: href(r) }));

  return [
    ...hits('lead', leads, (r) => `/pipeline/${r.id}`),
    ...hits('entry', entries, (r) => `/money/${r.id}`),
    ...hits('project', projects, (r) => `/projects/${r.id}`),
    ...hits('task', tasks, (r) => `/tasks?open=${r.id}`),
    ...hits('enquiry', enquiries, (r) => `/enquiries/${r.id}`),
    ...hits('post', posts, (r) => `/blog/${r.id}`),
    ...hits('subscriber', people, (r) => `/subscribers?q=${encodeURIComponent(r.detail ?? '')}`),
  ];
}

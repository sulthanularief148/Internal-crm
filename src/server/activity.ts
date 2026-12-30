import 'server-only';
import { like, query, type Param } from './db';
import type { TargetType } from './actor';

export interface Activity {
  id: number;
  at: string;
  on_date: string;
  actor: string;
  actor_kind: 'person' | 'claude';
  kind: string;
  result: string | null;
  target_type: TargetType;
  target_id: string;
  summary: string;
  detail: string | null;
  /** The company it was about, for lists that mix many companies. */
  about?: string | null;
}

const COLUMNS = 'wf_activity.id, at, on_date, actor, actor_kind, kind, result, target_type, target_id, summary, detail';

export function historyOf(type: TargetType, id: string, limit = 100): Promise<Activity[]> {
  return query<Activity>(
    `SELECT ${COLUMNS} FROM wf_activity WHERE target_type = ? AND target_id = ? ORDER BY id DESC LIMIT ${Math.min(limit, 500)}`,
    [type, id],
  );
}

export interface ActivityFilter {
  q?: string;
  who?: string;
  type?: string;
  before?: number;
  limit?: number;
}

export function listActivity(f: ActivityFilter = {}): Promise<Activity[]> {
  const parts = ['1 = 1'];
  const params: Param[] = [];
  if (f.who === 'claude') parts.push(`actor_kind = 'claude'`);
  else if (f.who) {
    parts.push('actor = ?');
    params.push(f.who);
  }
  if (f.type) {
    parts.push('target_type = ?');
    params.push(f.type);
  }
  if (f.before) {
    parts.push('wf_activity.id < ?');
    params.push(f.before);
  }
  if (f.q?.trim()) {
    parts.push(`(summary LIKE ? OR (target_type = 'lead' AND target_id IN (SELECT id FROM wf_leads WHERE company LIKE ?)))`);
    params.push(like(f.q.trim()), like(f.q.trim()));
  }
  return query<Activity>(
    `SELECT ${COLUMNS}, IF(target_type = 'lead', (SELECT company FROM wf_leads WHERE wf_leads.id = target_id), NULL) about
     FROM wf_activity WHERE ${parts.join(' AND ')} ORDER BY wf_activity.id DESC LIMIT ${Math.min(Math.max(1, f.limit ?? 60), 200)}`,
    params,
  );
}

export async function activityPeople(): Promise<string[]> {
  return (await query<{ actor: string }>(`SELECT DISTINCT actor FROM wf_activity WHERE actor_kind = 'person' ORDER BY actor LIMIT 30`)).map((r) => r.actor);
}

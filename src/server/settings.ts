import 'server-only';
import { Fields } from '@/lib/fields';
import { must, record, type Actor } from './actor';
import { db, now, one, tx, type Db } from './db';

/** Small settings kept as JSON, one row each. */
export async function readSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await one<{ v: string }>('SELECT v FROM wf_meta WHERE k = ?', [`set.${key}`]);
  if (!row) return fallback;
  try {
    return JSON.parse(row.v) as T;
  } catch {
    return fallback;
  }
}

export async function writeSetting(key: string, value: unknown, on: Db = db): Promise<void> {
  await on.exec(
    'INSERT INTO wf_meta (k, v, updated_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v), updated_at = VALUES(updated_at)',
    [`set.${key}`, JSON.stringify(value), now()],
  );
}

export interface Targets {
  touches: number;
  conversations: number;
  meetings: number;
  proposals: number;
}

export const DEFAULT_TARGETS: Targets = { touches: 100, conversations: 10, meetings: 3, proposals: 2 };

export function readTargets(): Promise<Targets> {
  return readSetting('targets', DEFAULT_TARGETS);
}

export async function saveTargets(actor: Actor, input: Fields): Promise<void> {
  must(actor, 'setup');
  const before = await readTargets();
  const read = (k: keyof Targets, label: string) => input.int(k, { label, min: 0, max: 10_000 }) ?? before[k];
  const next: Targets = {
    touches: read('touches', 'Contacts'),
    conversations: read('conversations', 'Conversations'),
    meetings: read('meetings', 'Meetings'),
    proposals: read('proposals', 'Proposals'),
  };
  input.done();
  await tx(async (t) => {
    await writeSetting('targets', next, t);
    await record(t, actor, {
      kind: 'edited', target_type: 'setup', target_id: 'targets',
      summary: `Changed the weekly targets to ${next.touches} contacts, ${next.conversations} conversations, ${next.meetings} meetings and ${next.proposals} proposals`,
    });
  });
}

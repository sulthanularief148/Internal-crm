import 'server-only';
import { PanelError } from '@/lib/fields';
import { todayIn } from '@/lib/dates';
import { now, type Db } from './db';

/** Who is doing something: a person who signed in, Claude through its key, or a visitor through a form on the website. */
export interface Actor {
  id: string;
  name: string;
  role: 'owner' | 'partner' | 'claude' | 'website';
  partner_id: string | null;
}

/**
 * What each role may do beyond looking. Partners see everything and change
 * nothing. Claude adds and changes things for the owner, but can never delete,
 * change profit shares or touch logins, whatever it is asked.
 */
const RIGHTS = {
  change: ['owner', 'claude', 'website'],
  remove: ['owner'],
  shares: ['owner'],
  logins: ['owner'],
  publish: ['owner'],
  setup: ['owner'],
} as const;

export type Right = keyof typeof RIGHTS;

export function can(actor: Pick<Actor, 'role'>, right: Right): boolean {
  return (RIGHTS[right] as readonly string[]).includes(actor.role);
}

const REFUSED: Record<Right, string> = {
  change: 'Only the owner can add or change things',
  remove: 'Only the owner can remove or restore things',
  shares: 'Only the owner can change profit shares and capital',
  logins: 'Only the owner can manage logins',
  publish: 'Only the owner can publish to the website',
  setup: 'Only the owner can do this',
};

export function must(actor: Actor, right: Right): void {
  if (!can(actor, right)) throw new PanelError(REFUSED[right], 403);
}

export type TargetType = 'lead' | 'task' | 'entry' | 'file' | 'partner' | 'project' | 'decision' | 'week' | 'enquiry' | 'subscriber' | 'post' | 'login' | 'setup';

export interface Happening {
  kind: string;
  target_type: TargetType;
  target_id: string;
  summary: string;
  result?: string | null;
  detail?: unknown;
  /** The day it happened, when that is not the day it was typed in. */
  on_date?: string;
}

/**
 * Writes one line in the history. Every change goes through here, so this is
 * also the last gate: for someone who may only look it fails, and takes the
 * change with it. Their own password is the one thing they may change.
 */
export async function record(db: Db, actor: Actor, h: Happening): Promise<void> {
  if (h.target_type !== 'login' || h.target_id !== actor.id) must(actor, 'change');
  await db.exec(
    `INSERT INTO wf_activity (at, on_date, actor, actor_kind, kind, result, target_type, target_id, summary, detail)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      now(),
      h.on_date ?? todayIn(),
      actor.name.slice(0, 120),
      actor.role === 'claude' ? 'claude' : 'person',
      h.kind,
      h.result ?? null,
      h.target_type,
      h.target_id,
      h.summary.slice(0, 500),
      h.detail === undefined || h.detail === null ? null : JSON.stringify(h.detail),
    ],
  );
}

export interface Change {
  field: string;
  from: string | number | null;
  to: string | number | null;
}

/** Which of the sent fields really differ from what is saved. */
export function changed(before: object, patch: Record<string, unknown>): Change[] {
  const old = before as Record<string, string | number | null>;
  return Object.entries(patch)
    .filter(([k, v]) => v !== undefined && (old[k] ?? null) !== (v ?? null))
    .map(([field, to]) => ({ field, from: old[field] ?? null, to: (to ?? null) as string | number | null }));
}

/** "stage, next step and notes" */
export function listWords(words: string[]): string {
  if (words.length < 2) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

import 'server-only';
import { refresh } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { PanelError } from '@/lib/fields';
import type { Result } from '@/lib/result';
import { must, type Actor } from './actor';
import { currentUser } from './session';
import { actorOf, type User } from './users';

type Done = { message?: string; id?: string; data?: string } | string | void;

/**
 * Runs one change asked for on screen: checks that this person may change
 * things, turns problems into words for the form, and refreshes the page
 * behind it when it worked.
 */
export function act(work: (actor: Actor) => Promise<Done>): Promise<Result> {
  return actForMyself((user) => {
    const actor = actorOf(user);
    must(actor, 'change');
    return work(actor);
  });
}

/** The same for what people do to their own login, such as a new password. Everyone who is signed in may. */
export async function actForMyself(work: (user: User) => Promise<Done>): Promise<Result> {
  try {
    const user = await currentUser();
    if (!user) return { ok: false, message: 'You are signed out. Sign in again and repeat this', at: Date.now() };
    const r = await work(user);
    refresh();
    return { ok: true, ...(typeof r === 'string' ? { message: r } : r), at: Date.now() };
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof PanelError) return { ok: false, message: err.message, fields: err.fields, at: Date.now() };
    console.error('Panel action failed:', err);
    return { ok: false, message: 'That was not saved. Check your connection and try again', at: Date.now() };
  }
}

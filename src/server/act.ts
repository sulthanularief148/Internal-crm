import 'server-only';
import { refresh } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { PanelError } from '@/lib/fields';
import type { Result } from '@/lib/result';
import type { Actor } from './actor';
import { currentUser } from './session';
import { actorOf, type User } from './users';

/**
 * Runs one change asked for on screen: checks who is asking, turns problems
 * into words for the form, and refreshes the page behind it when it worked.
 */
export async function act(work: (actor: Actor, user: User) => Promise<{ message?: string; id?: string; data?: string } | string | void>): Promise<Result> {
  try {
    const user = await currentUser();
    if (!user) return { ok: false, message: 'You are signed out. Sign in again and repeat this', at: Date.now() };
    const r = await work(actorOf(user), user);
    refresh();
    return { ok: true, ...(typeof r === 'string' ? { message: r } : r), at: Date.now() };
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof PanelError) return { ok: false, message: err.message, fields: err.fields, at: Date.now() };
    console.error('Panel action failed:', err);
    return { ok: false, message: 'That was not saved. Check your connection and try again', at: Date.now() };
  }
}

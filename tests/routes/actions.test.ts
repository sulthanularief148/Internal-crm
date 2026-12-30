import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { addLogins, addPartners, freshDatabase } from '../db/setup';
import { exec, one, query } from '@/server/db';

/** What the forms and buttons on screen call, for the owner and for a partner who may only look. */

const jar = new Map<string, string>();
const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock('next/cache', () => ({ refresh }));
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: (k: string) => (jar.has(k) ? { name: k, value: jar.get(k)! } : undefined), set: (k: string, v: string) => void jar.set(k, v), delete: (k: string) => void jar.delete(k) }),
  headers: async () => new Headers(),
}));

const actions = await import('@/app/actions');
const { chosenTheme } = await import('@/lib/theme');
const { hashPassword } = await import('@/server/passwords');
const { currentUser, startSession } = await import('@/server/session');
const { userForSession } = await import('@/server/users');

const signInAs = async (id: string) => {
  const { session_v } = (await one<{ session_v: number }>('SELECT session_v FROM wf_users WHERE id = ?', [id]))!;
  await startSession((await userForSession(id, session_v))!);
};
const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

/** For everyone: getting in and out, and the colours on their own screen. */
const OPEN = ['signIn', 'signOut', 'acceptInvite', 'setTheme'];
/** What a person does to their own login, whoever they are. */
const MINE = ['changePassword', 'signOutOthers'];
const CHANGES = Object.entries(actions).filter(([name]) => ![...OPEN, ...MINE].includes(name)) as [string, (sent: FormData) => Promise<unknown>][];

freshDatabase();
beforeAll(addPartners);
beforeAll(addLogins);
beforeEach(() => {
  jar.clear();
  refresh.mockClear();
});

describe('a partner, who may only look', () => {
  it.each(CHANGES)('is refused %s before anything they sent is read', async (_name, action) => {
    await signInAs('user_partner');
    expect(await action(form({}))).toMatchObject({ ok: false, message: 'Only the owner can add or change things' });
    expect(refresh).not.toHaveBeenCalled();
  });

  it('still looks after their own login', async () => {
    await exec('UPDATE wf_users SET password_hash = ? WHERE id = ?', [await hashPassword('the old password'), 'user_partner']);
    await signInAs('user_partner');
    expect(await actions.changePassword(form({ current: 'not this one', next: 'a new long password', again: 'a new long password' }))).toMatchObject({ ok: false, fields: { current: 'Not right' } });
    expect(await actions.changePassword(form({ current: 'the old password', next: 'a new long password', again: 'a new long password' }))).toMatchObject({ ok: true });
    expect(await actions.signOutOthers()).toMatchObject({ ok: true });
    expect(await currentUser()).toMatchObject({ id: 'user_partner', role: 'partner' });
    expect(await query('SELECT actor, target_type, target_id, summary FROM wf_activity')).toEqual([{ actor: 'Bilal', target_type: 'login', target_id: 'user_partner', summary: 'Bilal changed their password' }]);
  });
});

describe('the owner', () => {
  it('changes things as before, and the page behind the form is drawn again', async () => {
    await signInAs('user_owner');
    expect(await actions.saveTask(form({ title: 'Order the seal' }))).toMatchObject({ ok: true, message: 'Task added' });
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});

describe('light and dark', () => {
  it('is remembered for the next visit, also for a partner, until they follow their device again', async () => {
    await signInAs('user_partner');
    await actions.setTheme('dark');
    expect(chosenTheme(jar.get('wf_theme'))).toBe('dark');
    await actions.setTheme('light');
    expect(chosenTheme(jar.get('wf_theme'))).toBe('light');
    await actions.setTheme('auto');
    expect(jar.has('wf_theme')).toBe(false);
    expect(chosenTheme(jar.get('wf_theme'))).toBeNull();
  });

  it('takes nothing else from the cookie', () => {
    expect(chosenTheme('blue')).toBeNull();
    expect(chosenTheme('')).toBeNull();
  });
});

import { beforeAll, describe, expect, it } from 'vitest';
import { exec, one } from '@/server/db';
import { actorForKey, createKey, listKeys, revokeKey } from '@/server/keys';
import { hashPassword } from '@/server/passwords';
import {
  acceptInvite, actorOf, changePassword, inviteInfo, inviteUser, limitAttempts, listUsers, renewInvite, saveWhoIAm, setUserActive, signIn, signOutEverywhere, userForSession, type User,
} from '@/server/users';
import { addPartners, claude, f, freshDatabase, partner } from './setup';

freshDatabase();

const FIRST = 'first owner password';
const SECOND = 'second owner password';

describe('logins', () => {
  let me: User;

  beforeAll(async () => {
    process.env.ADMIN_EMAIL = 'Owner@Example.com';
    process.env.ADMIN_PASSWORD_HASH = await hashPassword(FIRST);
    await addPartners();
  });

  it('lets the owner in with the password from the hosting settings', async () => {
    await expect(signIn('owner@example.com', 'wrong', '1.1.1.1')).rejects.toThrow('do not match');
    await expect(signIn('someone@example.com', FIRST, '1.1.1.1')).rejects.toThrow('do not match');
    me = await signIn(' OWNER@example.com ', FIRST, '1.1.1.1');
    expect(me).toMatchObject({ role: 'owner', email: 'owner@example.com' });
    // Signing in again finds the same person.
    expect((await signIn('owner@example.com', FIRST, '1.1.1.1')).id).toBe(me.id);
    expect(await userForSession(me.id, me.session_v)).toMatchObject({ id: me.id });
  });

  it('turns the old password off once a new one is chosen, and signs out other devices', async () => {
    const old = me.session_v;
    await expect(changePassword(me, 'wrong', SECOND)).rejects.toThrow('current password');
    await expect(changePassword(me, FIRST, 'short')).rejects.toThrow('at least 10');
    me = await changePassword(me, FIRST, SECOND);
    expect(await userForSession(me.id, old)).toBeNull();
    await expect(signIn('owner@example.com', FIRST, '1.1.1.1')).rejects.toThrow('do not match');
    expect((await signIn('owner@example.com', SECOND, '1.1.1.1')).id).toBe(me.id);
  });

  it('gives a way back in when the hosting password is changed', async () => {
    process.env.ADMIN_PASSWORD_HASH = await hashPassword('rescue password 42');
    expect((await signIn('owner@example.com', 'rescue password 42', '1.1.1.1')).id).toBe(me.id);
    // The forgotten one stops working.
    await expect(signIn('owner@example.com', SECOND, '1.1.1.1')).rejects.toThrow('do not match');
  });

  it('invites a partner with a link that works once', async () => {
    const boss = actorOf(me);
    await expect(inviteUser(partner, f({ email: 'x@example.com', name: 'X' }))).rejects.toThrow('Only the owner');
    await expect(inviteUser(claude, f({ email: 'x@example.com', name: 'X' }))).rejects.toThrow('Only the owner');
    // A login is only ever made for a partner, and only for looking.
    await expect(inviteUser(boss, f({ email: 'x@example.com', name: 'X' }))).rejects.toThrow('Partner is needed');
    await expect(inviteUser(boss, f({ email: 'x@example.com', partner_id: 'nobody' }))).rejects.toThrow('Choose one of the partners');
    const { id, token } = await inviteUser(boss, f({ email: 'Bilal@Example.com', partner_id: 'bilal', role: 'owner' }));
    await expect(inviteUser(boss, f({ email: 'bilal@example.com', partner_id: 'chitra' }))).rejects.toThrow('already a login');
    expect(await inviteInfo(token)).toEqual({ name: 'Bilal', email: 'bilal@example.com' });
    expect(await inviteInfo('nonsense')).toBeNull();
    expect((await listUsers()).find((u) => u.id === id)).toMatchObject({ state: 'invited', role: 'partner' });
    // The link itself is never stored.
    expect(JSON.stringify(await one('SELECT * FROM wf_users WHERE id = ?', [id]))).not.toContain(token);

    await expect(acceptInvite(token, '1234567890', '2.2.2.2')).rejects.toThrow('easy to guess');
    const b = await acceptInvite(token, 'four random words here', '2.2.2.2');
    expect(b).toMatchObject({ role: 'partner', partner_id: 'bilal' });
    await expect(acceptInvite(token, 'four random words here', '2.2.2.2')).rejects.toThrow('expired');
    expect((await signIn('bilal@example.com', 'four random words here', '2.2.2.2')).id).toBe(id);
  });

  it('ties the owner to their own partner entry', async () => {
    await expect(saveWhoIAm(partner, 'asha')).rejects.toThrow('Only the owner');
    await expect(saveWhoIAm(claude, 'asha')).rejects.toThrow('Only the owner');
    await expect(saveWhoIAm(actorOf(me), 'nobody')).rejects.toThrow('Choose one of the partners');
    await expect(saveWhoIAm(actorOf(me), 'bilal')).rejects.toThrow('Bilal already has a login');
    await saveWhoIAm(actorOf(me), 'asha');
    me = (await userForSession(me.id, me.session_v))!;
    // The first login is only called "Owner" until the panel knows who it is.
    expect(me).toMatchObject({ partner_id: 'asha', name: 'Asha', role: 'owner' });
  });

  it('turns a login off at once', async () => {
    const b = await signIn('bilal@example.com', 'four random words here', '2.2.2.2');
    await setUserActive(actorOf(me), b.id, false);
    expect(await userForSession(b.id, b.session_v)).toBeNull();
    await expect(signIn('bilal@example.com', 'four random words here', '2.2.2.2')).rejects.toThrow('do not match');
    await expect(setUserActive(actorOf(me), me.id, false)).rejects.toThrow('your own login');
  });

  it('replaces a forgotten password with a new link, and lets old links expire', async () => {
    const b = (await listUsers()).find((u) => u.email === 'bilal@example.com')!;
    const { token } = await renewInvite(actorOf(me), b.id);
    await exec('UPDATE wf_users SET invite_expires = ? WHERE id = ?', ['2020-01-01T00:00:00.000Z', b.id]);
    await expect(acceptInvite(token, 'another good password', '3.3.3.3')).rejects.toThrow('expired');
    const again = await renewInvite(actorOf(me), b.id);
    await acceptInvite(again.token, 'another good password', '3.3.3.3');
    await expect(signIn('bilal@example.com', 'four random words here', '3.3.3.3')).rejects.toThrow('do not match');
  });

  it('signs out everywhere', async () => {
    const u = await signIn('bilal@example.com', 'another good password', '3.3.3.3');
    await signOutEverywhere(u.id);
    expect(await userForSession(u.id, u.session_v)).toBeNull();
  });

  it('stops guessing after ten tries', async () => {
    let last = '';
    for (let i = 0; i < 12; i++) last = await signIn('dev@example.com', `guess ${i}`, '9.9.9.9').then(() => 'in', (e: Error) => e.message);
    expect(last).toContain('Too many tries');
    // Someone else's email is not affected.
    await expect(signIn('owner@example.com', 'rescue password 42', '1.1.1.1')).resolves.toBeTruthy();
  });

  it('counts tries that arrive at the same moment', async () => {
    const all = await Promise.allSettled(Array.from({ length: 40 }, () => limitAttempts('burst', 10, 15)));
    expect(all.filter((r) => r.status === 'fulfilled').length).toBeLessThanOrEqual(10);
    // Refused tries are not kept, so waiting is always enough.
    expect((await one<{ n: number }>(`SELECT COUNT(*) n FROM wf_attempts WHERE k = 'burst'`))!.n).toBeLessThanOrEqual(10);
  });

  it('does not let a stranger lock the owner out', async () => {
    for (let i = 0; i < 12; i++) await signIn('owner@example.com', `guess ${i}`, '8.8.4.4').catch(() => undefined);
    await expect(signIn('owner@example.com', 'rescue password 42', '8.8.4.4')).rejects.toThrow('Too many tries');
    await expect(signIn('owner@example.com', 'rescue password 42', '1.1.1.1')).resolves.toBeTruthy();
  });
});

describe('keys for Claude', () => {
  it('works until it is turned off, and is only ever shown once', async () => {
    const boss = actorOf((await listUsers()).find((u) => u.role === 'owner')!);
    await expect(createKey(partner, f({}))).rejects.toThrow('Only the owner');
    const { id, key } = await createKey(boss, f({ name: 'Claude' }));
    expect(await actorForKey(key)).toMatchObject({ role: 'claude', name: 'Claude', id });
    expect(await actorForKey(`${key}x`)).toBeNull();
    expect(await actorForKey('')).toBeNull();
    const [row] = await listKeys();
    expect(row).toMatchObject({ id, hint: key.slice(-4) });
    expect(JSON.stringify(await one('SELECT * FROM wf_tokens WHERE id = ?', [id]))).not.toContain(key);
    await revokeKey(boss, id);
    expect(await actorForKey(key)).toBeNull();
    expect(await listKeys()).toEqual([]);
  });
});

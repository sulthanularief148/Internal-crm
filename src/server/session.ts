import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { jwtVerify, SignJWT } from 'jose';
import { actorOf, userForSession, type User } from './users';
import type { Actor } from './actor';

const COOKIE = 'wf_session';
const DAYS = 30;

function secret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET must be configured');
  return new TextEncoder().encode(s);
}

/** Remembers a sign-in on this browser. Page scripts cannot read the cookie. */
export async function startSession(user: User): Promise<void> {
  const token = await new SignJWT({ v: user.session_v })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setAudience('panel')
    .setIssuedAt()
    .setExpirationTime(`${DAYS}d`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DAYS * 86_400,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/** Who is signed in. Asked once per request, however many parts need it. */
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { audience: 'panel', algorithms: ['HS256'] });
    if (!payload.sub || typeof payload.v !== 'number') return null;
    return await userForSession(payload.sub, payload.v);
  } catch (err) {
    if ((err as { code?: string }).code?.startsWith('ERR_J')) return null;
    throw err;
  }
});

/** For pages: sends anyone who is not signed in to the sign-in page. */
export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect('/login');
  return user;
}

export async function requireActor(): Promise<Actor> {
  return actorOf(await requireUser());
}

/**
 * Loads a page's data while the sign-in is being checked. Nothing is shown
 * unless the check passes, and only a browser with a cookie gets this far.
 */
export async function withUser<T>(load: () => Promise<T>): Promise<[User, T]> {
  if (!(await cookies()).get(COOKIE)) redirect('/login');
  const data = load();
  data.catch(() => undefined);
  const user = await requireUser();
  return [user, await data];
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
}

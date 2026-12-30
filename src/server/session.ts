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

/** What the cookie says, when it is one this panel gave out. Needs no database. */
const ticket = cache(async (): Promise<{ id: string; version: number } | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { audience: 'panel', algorithms: ['HS256'] });
    return payload.sub && typeof payload.v === 'number' ? { id: payload.sub, version: payload.v } : null;
  } catch (err) {
    if ((err as { code?: string }).code?.startsWith('ERR_J')) return null;
    throw err;
  }
});

/** Who is signed in. Asked once per request, however many parts need it. */
export const currentUser = cache(async (): Promise<User | null> => {
  const t = await ticket();
  return t && userForSession(t.id, t.version);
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
 * Loads a page's data while the login is looked up. Nothing is shown unless
 * that passes too, and a cookie this panel did not give out loads nothing.
 */
export async function withUser<T>(load: () => Promise<T>): Promise<[User, T]> {
  if (!(await ticket())) redirect('/login');
  const data = load();
  data.catch(() => undefined);
  const user = await requireUser();
  return [user, await data];
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
}

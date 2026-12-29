import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { after } from 'next/server';
import { PanelError } from '@/lib/fields';
import type { Actor } from './actor';
import { limitAttempts } from './users';

/**
 * The addresses that work without a login: the forms on webfarmtech.com and the
 * key of the automatic blog writer. Visitors have no account, so the guard is a
 * list of allowed websites, a limit per visitor and a hidden trap field.
 */

const SITES = ['https://webfarmtech.com', 'https://www.webfarmtech.com'];

function allowed(): string[] {
  const set = [...(process.env.PUBLIC_INTAKE_ORIGINS ?? '').split(','), process.env.NEXT_PUBLIC_SITE_URL ?? ''];
  return [...SITES, ...set.map((o) => o.trim().replace(/\/$/, '')).filter(Boolean)];
}

/** Lets a browser on an allowed website read the answer, and no other. */
export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get('origin');
  if (!origin || !allowed().includes(origin.replace(/\/$/, ''))) return { Vary: 'Origin' };
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
}

export const preflight = (req: Request) => new Response(null, { status: 204, headers: cors(req) });

export const ipOf = (req: Request) => req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';

/** Ten requests in 15 minutes from one place, counted for each form apart. */
export const limitVisitor = (req: Request, what: string, message = 'Too many submissions. Please try again later.') => limitAttempts(`${what}:${ipOf(req)}`, 10, 15, message);

/** Runs one public request. Problems come back in the words the website shows. */
export async function publicly(req: Request, broken: string, work: () => Promise<{ status?: number; body: Record<string, unknown> }>): Promise<Response> {
  try {
    const { status = 200, body } = await work();
    return Response.json(body, { status, headers: cors(req) });
  } catch (err) {
    if (err instanceof PanelError) return Response.json({ message: err.message, success: false }, { status: err.status, headers: cors(req) });
    console.error(`${req.method} ${new URL(req.url).pathname} failed:`, err);
    return Response.json({ message: broken, success: false }, { status: 500, headers: cors(req) });
  }
}

/** Does slow work, such as sending an email, once the visitor has their answer. */
export function later(what: string, work: () => Promise<unknown>): void {
  after(() => work().catch((err: unknown) => console.error(`${what} failed:`, err)));
}

/** A form sends text, but a program may send a number or a list. */
export const said = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : Array.isArray(v) ? v.map(said).filter(Boolean).join(', ') : '');

export async function jsonBody(req: Request): Promise<Record<string, unknown>> {
  const body: unknown = await req.json().catch(() => undefined);
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new PanelError('Body must be JSON.');
  return body as Record<string, unknown>;
}

// ── The blog writer ─────────────────────────────────────────────

/** What the writer's key does shows in History under this name. */
export const WRITER: Actor = { id: 'blog-writer', name: 'Blog writer', role: 'claude', partner_id: null };

/** BLOG_API_KEY reaches the articles only, never enquiries, money or people. */
function hasBlogKey(req: Request): boolean {
  const want = process.env.BLOG_API_KEY ?? '';
  const got = req.headers.get('x-api-key') ?? '';
  if (want.length < 32) return false;
  const a = Buffer.from(got);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function asWriter(req: Request, what: string, broken: string, work: () => Promise<{ status?: number; body: Record<string, unknown> }>, busy = 'Too many requests, try again later.'): Promise<Response> {
  return publicly(req, broken, async () => {
    if (!hasBlogKey(req)) throw new PanelError('Unauthorized', 401);
    await limitVisitor(req, `blog-${what}`, busy);
    return work();
  });
}

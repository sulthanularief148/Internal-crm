import { NextResponse } from 'next/server';
import { getPool, getOrCreateSharedOrganizationId } from '@/lib/db';
import { isRateLimited, clientKeyFromRequest } from '@/lib/rateLimit';

/**
 * Support for public intake endpoints — the website forms on webfarmtech.com
 * that post inquiries and newsletter signups.
 *
 * These cannot require a bearer token: the visitor filling in a contact form
 * has no account and no session. They are protected instead by an origin
 * allowlist, per-IP rate limiting, and the honeypot field the forms already
 * carry. Read/update/delete on the same resources stay authenticated.
 */

/** Origins allowed to post to the public intake endpoints. */
export function allowedOrigins(): string[] {
  const configured = (process.env.PUBLIC_INTAKE_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (site) configured.push(site.replace(/\/$/, ''));

  return Array.from(new Set(configured));
}

/**
 * CORS headers for a public intake response. Echoes the request origin only
 * when it is allowlisted, so the allowlist is actually enforced by the browser
 * rather than being decorative.
 */
export function intakeCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin');
  const allowed = allowedOrigins();

  if (!origin || !allowed.includes(origin.replace(/\/$/, ''))) return {};

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

/** Preflight handler shared by the public intake routes. */
export function intakePreflight(req: Request) {
  return new NextResponse(null, { status: 204, headers: intakeCorsHeaders(req) });
}

/**
 * Per-IP throttle for public submissions. Returns a 429 response when the
 * caller is over the limit, or null when the request may proceed.
 */
export function intakeRateLimit(req: Request, bucket: string) {
  if (isRateLimited(clientKeyFromRequest(req, bucket))) {
    return NextResponse.json(
      { message: 'Too many submissions. Please try again later.', success: false },
      { status: 429, headers: intakeCorsHeaders(req) },
    );
  }
  return null;
}

/**
 * The organization public submissions are filed under. v1 runs as a single
 * shared workspace, so this resolves to that one organization rather than
 * trusting anything the caller sends.
 */
export async function resolveIntakeOrganizationId(): Promise<number | null> {
  const pool = getPool();
  if (!pool) return null;
  return getOrCreateSharedOrganizationId(pool);
}

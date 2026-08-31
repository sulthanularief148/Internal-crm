import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { signToken } from '@/lib/auth';
import { verifyPassword, isLegacyHash } from '@/lib/password';
import { isRateLimited, clientKeyFromRequest } from '@/lib/rateLimit';

/**
 * Internal single-operator login.
 *
 * Credentials live in the environment, not the database — there is no signup
 * and no user table. Set either:
 *
 *   ADMIN_EMAIL + ADMIN_PASSWORD_HASH   (preferred; see scripts/hash-password.mjs)
 *   ADMIN_EMAIL + ADMIN_PASSWORD        (plaintext, acceptable for internal use)
 */

/** Constant-time string compare that does not leak length through early exit. */
function safeEqual(a: string, b: string): boolean {
  const ah = crypto.createHash('sha256').update(a).digest();
  const bh = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ah, bh);
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    if (isRateLimited(clientKeyFromRequest(req, `login:${email}`))) {
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminHash = process.env.ADMIN_PASSWORD_HASH;
    const adminPlain = process.env.ADMIN_PASSWORD;

    if (!adminEmail || (!adminHash && !adminPlain)) {
      console.error('Login attempted but ADMIN_EMAIL and ADMIN_PASSWORD/_HASH are not configured.');
      return NextResponse.json({ error: 'Login is not configured' }, { status: 500 });
    }

    // Always evaluate both checks so a wrong email and a wrong password take
    // the same path and cost roughly the same time.
    const emailOk = safeEqual(email.trim().toLowerCase(), adminEmail.trim().toLowerCase());

    let passwordOk = false;
    if (adminHash) {
      passwordOk = isLegacyHash(adminHash) ? false : verifyPassword(password, adminHash);
    } else if (adminPlain) {
      passwordOk = safeEqual(password, adminPlain);
    }

    if (!emailOk || !passwordOk) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = await signToken({ email: adminEmail, role: 'Owner' });

    return NextResponse.json({
      success: true,
      user: { name: 'Administrator', email: adminEmail, role: 'Owner' },
      token,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

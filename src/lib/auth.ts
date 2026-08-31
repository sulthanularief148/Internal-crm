import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET must be configured');
  }
  return new TextEncoder().encode(secret);
};

/**
 * Session payload. This is an internal, single-operator tool: there is no
 * signup, no organizations and no per-tenant scoping, so the session carries
 * nothing beyond who is signed in.
 */
export interface AuthPayload {
  email: string;
  role: string;
  [key: string]: unknown;
}

export async function signToken(payload: AuthPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getJwtSecretKey());
}

export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    return payload as AuthPayload;
  } catch {
    return null;
  }
}

/** Require a valid session. Returns the payload, or null when unauthenticated. */
export async function requireAuth(req: Request | NextRequest): Promise<AuthPayload | null> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  return verifyToken(authHeader.substring(7));
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ message, success: false }, { status: 401 });
}

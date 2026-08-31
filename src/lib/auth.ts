import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET must be configured');
  }
  return new TextEncoder().encode(secret);
};

export interface AuthPayload {
  id: number;
  email: string;
  role: string;
  organization_id: number;
  [key: string]: unknown;
}

export async function signToken(payload: AuthPayload): Promise<string> {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getJwtSecretKey());
  return token;
}

export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    return payload as AuthPayload;
  } catch {
    return null;
  }
}

export async function authenticateTenant(req: Request | NextRequest): Promise<AuthPayload | null> {
  const authHeader = req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    return verifyToken(token);
  }
  
  // Optional: check cookies if passed from frontend
  // const cookieStore = cookies();
  // const token = cookieStore.get('token')?.value;
  // if (token) return verifyToken(token);
  
  return null;
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ message, success: false }, { status: 401 });
}

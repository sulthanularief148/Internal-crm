import { NextResponse } from 'next/server';
import { getPool, getOrCreateSharedOrganizationId } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import { signToken } from '@/lib/auth';
import { isRateLimited, clientKeyFromRequest } from '@/lib/rateLimit';

export async function POST(req: Request) {
  try {
    const { orgName, name, email, password } = await req.json();

    if (!orgName || !name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (isRateLimited(clientKeyFromRequest(req, 'register'))) {
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }

    const pool = getPool();
    if (!pool) {
      return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
    }

    const timestamp = new Date().toISOString();
    const hashed = hashPassword(password);

    // Check if user already exists
    const [existingUsers]: any = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return NextResponse.json({ error: 'Email is already registered' }, { status: 400 });
    }

    // v1: everyone joins the single shared workspace (see getOrCreateSharedOrganizationId).
    // orgName is collected for UX continuity but does not create an isolated organization yet.
    const orgId = await getOrCreateSharedOrganizationId(pool);

    // Insert User (Member of the shared workspace)
    const [userResult]: any = await pool.execute(
      'INSERT INTO users (organization_id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [orgId, name, email, hashed, 'Member', timestamp]
    );

    const token = await signToken({
      id: userResult.insertId,
      email: email,
      role: 'Member',
      organization_id: orgId
    });

    return NextResponse.json({
      success: true,
      user: { id: userResult.insertId, name, email, role: 'Member', organization_id: orgId },
      token
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

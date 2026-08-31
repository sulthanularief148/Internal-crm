import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { verifyPassword, isLegacyHash, verifyLegacyPassword, hashPassword } from '@/lib/password';
import { signToken } from '@/lib/auth';
import { isRateLimited, clientKeyFromRequest } from '@/lib/rateLimit';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    if (isRateLimited(clientKeyFromRequest(req, `login:${email}`))) {
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }

    const pool = getPool();
    if (!pool) {
      return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
    }

    // Verify User
    const [users]: any = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const user = users[0];
    let passwordOk = false;

    if (isLegacyHash(user.password_hash)) {
      // Transparently upgrade accounts created before the scrypt migration.
      passwordOk = verifyLegacyPassword(password, user.password_hash);
      if (passwordOk) {
        const upgraded = hashPassword(password);
        await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [upgraded, user.id]);
      }
    } else {
      passwordOk = verifyPassword(password, user.password_hash);
    }

    if (!passwordOk) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = await signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      organization_id: user.organization_id
    });

    return NextResponse.json({ 
      success: true, 
      user: { id: user.id, name: user.name, email: user.email, role: user.role, organization_id: user.organization_id },
      token
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

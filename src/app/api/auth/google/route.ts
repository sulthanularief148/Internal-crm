import { NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';
import { getPool, getOrCreateSharedOrganizationId } from '@/lib/db';
import { signToken } from '@/lib/auth';

const client = new OAuth2Client(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

export async function POST(req: Request) {
  try {
    const { access_token } = await req.json();

    if (!access_token) {
      return NextResponse.json({ error: 'Missing access_token' }, { status: 400 });
    }

    // Fetch user info from Google
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    
    if (!userInfoRes.ok) {
      return NextResponse.json({ error: 'Failed to fetch user info from Google' }, { status: 400 });
    }

    const payload = await userInfoRes.json();
    
    if (!payload || !payload.email) {
      return NextResponse.json({ error: 'Invalid token payload' }, { status: 400 });
    }

    const { email, name } = payload;
    const pool = getPool();
    if (!pool) {
      return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
    }

    // Check if user exists
    const [existingUsers]: any = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    
    let user;
    if (existingUsers.length > 0) {
      user = existingUsers[0];
    } else {
      // v1: everyone joins the single shared workspace instead of getting an isolated org.
      const timestamp = new Date().toISOString();
      const orgId = await getOrCreateSharedOrganizationId(pool);

      // Insert User (Member of the shared workspace)
      const [userResult]: any = await pool.execute(
        'INSERT INTO users (organization_id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [orgId, name || 'User', email, 'GOOGLE_AUTH_NO_PASSWORD', 'Member', timestamp]
      );

      user = {
        id: userResult.insertId,
        email: email,
        role: 'Member',
        name: name || 'User',
        organization_id: orgId
      };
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
    console.error('Google OAuth error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

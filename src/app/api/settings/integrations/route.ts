import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from '@/lib/auth';

export async function POST(req: Request) {
  const auth = await authenticateTenant(req);
  if (!auth) return unauthorizedResponse();
  // Tenant comes from the verified token, never from the request body: the
  // previous version let any unauthenticated caller write API keys for any
  // tenant_id they named.
  const tenantId = auth.organization_id;

  try {
    const { keys } = await req.json();

    if (!keys || typeof keys !== 'object' || Array.isArray(keys)) {
      return NextResponse.json({ error: 'Missing or invalid keys' }, { status: 400 });
    }

    const pool = getPool();
    if (!pool) {
      return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
    }

    const timestamp = new Date().toISOString();

    // keys is expected to be an object: { 'OpenAI': 'sk-...', 'Google Maps': 'AIza...', ... }
    for (const [provider, apiKey] of Object.entries(keys)) {
      if (!apiKey || typeof apiKey !== 'string') continue; // Skip empty/non-string keys

      // Upsert the API key
      await pool.execute(
        `INSERT INTO tenant_integrations (tenant_id, provider, api_key, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE api_key = ?, updated_at = ?`,
        [tenantId, provider, apiKey, timestamp, timestamp, apiKey, timestamp]
      );
    }

    return NextResponse.json({ success: true, message: 'Integrations saved successfully' });
  } catch (err: any) {
    console.error('Integrations saving error:', err);
    return NextResponse.json({ error: 'Failed to save integrations' }, { status: 500 });
  }
}

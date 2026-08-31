import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
  const apiKeyConfigured = apiKey.length > 10;
  
  const mode = apiKeyConfigured ? 'LIVE' : 'MOCK';
  const provider = apiKeyConfigured ? 'GooglePlacesProvider' : 'GoogleMockProvider';

  return NextResponse.json({
    success: true,
    data: {
      mode,
      provider,
      apiKeyConfigured,
      quotaUsed: apiKeyConfigured ? 4998 : 0, // Stub for quota
      quotaTotal: 5000
    }
  });
}

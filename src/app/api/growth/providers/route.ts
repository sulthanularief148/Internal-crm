import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  // Stub for listing active providers from growth_providers
  return NextResponse.json({
    data: [
      { id: 'google-maps', name: 'Google Maps API', providerType: 'Maps', version: 'v1.0.0' },
      { id: 'indiamart', name: 'IndiaMART API', providerType: 'B2B', version: 'v2.1.0' }
    ]
  });
}

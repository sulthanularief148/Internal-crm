import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  // Architecture stub for search profiles
  return NextResponse.json({
    data: [
      { id: 1, name: 'B2B Manufacturers in US', industry: 'Manufacturing', country: 'US', priority: 'High', dailyLimit: 500 },
      { id: 2, name: 'Local Retailers', industry: 'Retail', radiusKm: 50, priority: 'Normal', dailyLimit: 100 }
    ]
  });
}

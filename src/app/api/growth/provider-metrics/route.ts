import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  // Stub for fetching from growth_provider_metrics
  return NextResponse.json({
    data: [
      { providerId: 'google-maps', requestsMade: 10450, successfulRequests: 10400, failedRequests: 50 },
      { providerId: 'indiamart', requestsMade: 2000, successfulRequests: 1950, failedRequests: 50 }
    ]
  });
}

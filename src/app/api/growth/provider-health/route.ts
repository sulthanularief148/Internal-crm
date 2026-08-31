import { NextResponse } from 'next/server';
import { ProviderHealthEngine } from '../../../../modules/growth/engines/providers/ProviderHealthEngine';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const engine = new ProviderHealthEngine();
  // Fetch from growth_provider_health table
  const stubs = [
    await engine.getProviderHealth('google-maps'),
    await engine.getProviderHealth('indiamart')
  ];
  return NextResponse.json({ data: stubs });
}

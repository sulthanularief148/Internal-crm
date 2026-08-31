import { NextResponse } from 'next/server';
import { LeadDiscoveryEngine } from '../../../../../modules/growth/engines/discovery/LeadDiscoveryEngine';
import { DiscoveryRequestDTO } from '../../../../../modules/growth/dto/discovery/DiscoveryDTOs';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const body: DiscoveryRequestDTO = await req.json();
    const engine = new LeadDiscoveryEngine();
    
    // In Sprint 10, the engine coordinates the job and pipeline.
    // If we call a stubbed connector, it will throw 'Not Implemented'.
    // We catch it and return 501 for extensions, or execute logic.
    
    const summary = await engine.runDiscovery(body, 'api-user');
    return NextResponse.json(summary, { status: 201 });
  } catch (error: any) {
    if (error.message.includes('not implemented')) {
      return NextResponse.json({ error: error.message }, { status: 501 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  // Stub for listing active discovery jobs
  return NextResponse.json({
    data: [
      { id: 1, sourceId: 'Google Maps API', status: 'Running', totalRecordsFound: 150 },
      { id: 2, sourceId: 'LinkedIn Sales Navigator', status: 'Completed', totalRecordsFound: 300 }
    ]
  });
}

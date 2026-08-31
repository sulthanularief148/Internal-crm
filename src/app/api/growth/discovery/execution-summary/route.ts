import { NextResponse } from 'next/server';
import { DiscoveryExecutionSummaryEngine } from '../../../../../modules/growth/engines/discovery/DiscoveryExecutionSummaryEngine';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

// Ideally this would be persisted in a DB.
// For now, we instantiate one to return mock data if needed.
const summaryEngine = new DiscoveryExecutionSummaryEngine();

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
  }

  const summary = summaryEngine.getSummary(jobId);
  return NextResponse.json({ success: true, data: summary || { status: 'pending or not found' } });
}

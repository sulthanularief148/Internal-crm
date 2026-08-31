import { NextResponse } from 'next/server';
import { DiscoveryWorkflowEngine } from '../../../../../modules/growth/engines/discovery/DiscoveryWorkflowEngine';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

// Keep instance in memory for this validation sprint
const engine = new DiscoveryWorkflowEngine();

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const body = await req.json();
    const jobId = `JOB-${Date.now()}`;
    
    // Fire and forget, or wait. The requirement says to run a full end-to-end workflow.
    // For validation, we can wait for the result.
    const result = await engine.runDiscoveryJob(
      jobId,
      body.providerId || 'google-places',
      body
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

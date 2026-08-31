import { NextResponse } from 'next/server';
import { DiscoveryTimelineEngine } from '../../../../../modules/growth/engines/discovery/DiscoveryTimelineEngine';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

const timelineEngine = new DiscoveryTimelineEngine();

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
  }

  const timeline = timelineEngine.getTimeline(jobId);
  return NextResponse.json({ success: true, data: timeline });
}

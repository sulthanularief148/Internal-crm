import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
  }

  return NextResponse.json({ 
    success: true, 
    data: [
      `[${new Date().toISOString()}] Initialized Job ${jobId}`,
      `[${new Date().toISOString()}] Successfully executed pipeline`
    ] 
  });
}

import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  // Return stubbed history for UI validation
  return NextResponse.json({ 
    success: true, 
    data: [
      { jobId: 'JOB-1', keyword: 'Software Agencies', location: 'London', status: 'Completed', date: new Date().toISOString() }
    ] 
  });
}

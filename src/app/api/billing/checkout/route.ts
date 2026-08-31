import { NextResponse } from 'next/server';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
  return NextResponse.json(
    {
      error: 'Billing checkout is not configured',
      message: 'A payment provider and webhook verification must be configured before checkout can be enabled.',
    },
    { status: 501 },
  );
}

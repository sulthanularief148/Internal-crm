import { NextResponse } from 'next/server';
import { askGemini } from '@/lib/gemini';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const body = await req.json();
    const { message, history } = body;

    if (!message) {
      return NextResponse.json({ message: 'Missing message parameter' }, { status: 400 });
    }

    const reply = await askGemini(message, history || []);

    return NextResponse.json({ reply }, { status: 200 });

  } catch (err) {
    console.error('❌ Error handling POST /api/chat:', err);
    return NextResponse.json({ message: 'Internal server error processing AI completion' }, { status: 500 });
  }
}

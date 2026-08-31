import { NextResponse } from 'next/server';
import { OutreachDispatchEngine } from '@/modules/growth/outreach/engines/OutreachDispatchEngine';
import { TwilioProvider } from '@/modules/growth/whatsapp/providers/TwilioProvider';
import { IEmailProvider } from '@/modules/growth/delivery/interfaces/IEmailProvider';
import { AIPersonalizationEngine } from '@/modules/growth/ai/engines/AIPersonalizationEngine';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

class MockEmailProvider implements IEmailProvider {
  async sendEmail(to: string, subject: string, body: string) {
    return true;
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { campaignId } = await req.json();
    if (!campaignId) {
      return NextResponse.json({ success: false, error: 'Campaign ID required' }, { status: 400 });
    }

    const emailProvider = new MockEmailProvider();
    const whatsappProvider = new TwilioProvider();
    const aiEngine = new AIPersonalizationEngine();
    const engine = new OutreachDispatchEngine(emailProvider, whatsappProvider, aiEngine);
    
    const result = await engine.executeCampaign(campaignId);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Outreach Execution Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

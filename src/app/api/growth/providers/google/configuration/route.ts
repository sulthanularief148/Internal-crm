import { NextResponse } from 'next/server';
import { ProviderConfigurationEngine } from '../../../../../../modules/growth/engines/providers/ProviderConfigurationEngine';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const configEngine = new ProviderConfigurationEngine();
    const config = await configEngine.getConfiguration('google-places', 'Development');
    
    // Mask the API key for UI delivery
    const safeConfig = {
      ...config,
      apiKey: config.apiKey ? '****************' + config.apiKey.slice(-4) : 'Not Configured'
    };
    
    return NextResponse.json({ data: safeConfig });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

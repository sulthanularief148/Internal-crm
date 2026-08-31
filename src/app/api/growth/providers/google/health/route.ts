import { NextResponse } from 'next/server';
import { ProviderFactory } from '../../../../../../modules/growth/providers/core/ProviderFactory';
import { ProviderConfigurationEngine } from '../../../../../../modules/growth/engines/providers/ProviderConfigurationEngine';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const configEngine = new ProviderConfigurationEngine();
    const config = await configEngine.getConfiguration('google-places', 'Development');
    
    const factory = new ProviderFactory();
    const provider = factory.createProvider('google-places', config);
    
    const health = await provider.getHealth();
    
    return NextResponse.json({ data: health });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

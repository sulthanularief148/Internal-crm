import { NextResponse } from 'next/server';
import { ProviderPipeline } from '../../../../../../modules/growth/providers/ProviderPipeline';
import { ProviderConfigurationEngine } from '../../../../../../modules/growth/engines/providers/ProviderConfigurationEngine';
import { SearchRequestBuilder } from '../../../../../../modules/growth/providers/core/SearchRequestBuilder';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const configEngine = new ProviderConfigurationEngine();
    const config = await configEngine.getConfiguration('google-places', 'Development');

    const pipeline = new ProviderPipeline();
    const searchRequest = new SearchRequestBuilder()
      .withKeyword('software companies in New York')
      .withLimit(2)
      .build();

    const result = await pipeline.execute('google-places', {
      jobId: 'TEST-1234',
      userId: 'admin',
      timestamp: new Date(),
      configuration: config
    }, searchRequest);

    return NextResponse.json({ data: result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

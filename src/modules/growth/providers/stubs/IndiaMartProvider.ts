import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class IndiaMartProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'indiamart',
      name: 'IndiaMART Provider',
      version: '1.0.0',
      providerType: 'B2B Directory',
      description: 'B2B leads from IndiaMART platform.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: true,
        supportsVerification: false,
        maxBatchSize: 100,
        rateLimitPerMinute: 120,
        supportsPagination: true,
        requiresAuthentication: true
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    throw new NotImplementedException();
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    throw new NotImplementedException('IndiaMartProvider execution is not implemented in Sprint 11.');
  }
}

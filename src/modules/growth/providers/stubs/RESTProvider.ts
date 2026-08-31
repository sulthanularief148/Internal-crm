import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class RESTProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'generic-rest',
      name: 'Generic REST API Provider',
      version: '1.0.0',
      providerType: 'REST API',
      description: 'Abstract provider for custom REST integrations.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: true,
        supportsVerification: true,
        maxBatchSize: 100,
        rateLimitPerMinute: 60,
        supportsPagination: true,
        requiresAuthentication: true
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    throw new NotImplementedException();
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    throw new NotImplementedException('RESTProvider execution is not implemented in Sprint 11.');
  }
}

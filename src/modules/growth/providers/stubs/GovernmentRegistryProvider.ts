import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class GovernmentRegistryProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'gov-registry',
      name: 'Government Business Registry',
      version: '1.0.0',
      providerType: 'Government DB',
      description: 'Provides official business registration details.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: true,
        supportsVerification: true,
        maxBatchSize: 50,
        rateLimitPerMinute: 30,
        supportsPagination: true,
        requiresAuthentication: true
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    throw new NotImplementedException();
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    throw new NotImplementedException('GovernmentRegistryProvider execution is not implemented in Sprint 11.');
  }
}

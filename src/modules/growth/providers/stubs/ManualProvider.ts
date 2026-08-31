import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class ManualProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'manual-entry',
      name: 'Manual Entry Provider',
      version: '1.0.0',
      providerType: 'Manual',
      description: 'Provides ingestion logic for manually entered leads.',
      capabilities: {
        supportsSearch: false,
        supportsEnrichment: false,
        supportsVerification: false,
        maxBatchSize: 1,
        rateLimitPerMinute: 9999,
        supportsPagination: false,
        requiresAuthentication: true
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    throw new NotImplementedException();
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    throw new NotImplementedException('ManualProvider execution is not implemented in Sprint 11.');
  }
}

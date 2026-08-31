import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class GoogleMapsProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'google-maps',
      name: 'Google Maps Provider',
      version: '1.0.0',
      providerType: 'Maps',
      description: 'Map scraping and business discovery provider.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: false,
        supportsVerification: false,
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
    throw new NotImplementedException('GoogleMapsProvider execution is not implemented in Sprint 11.');
  }
}

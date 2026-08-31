import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class GooglePlacesProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'google-places',
      name: 'Google Places API',
      version: '1.0.0',
      providerType: 'Places',
      description: 'Provides rich location and business details from Google.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: true,
        supportsVerification: true,
        maxBatchSize: 1,
        rateLimitPerMinute: 600,
        supportsPagination: true,
        requiresAuthentication: true
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    throw new NotImplementedException();
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    throw new NotImplementedException('GooglePlacesProvider execution is not implemented in Sprint 11.');
  }
}

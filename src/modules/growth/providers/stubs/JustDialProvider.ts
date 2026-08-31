import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class JustDialProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'justdial',
      name: 'JustDial Provider',
      version: '1.0.0',
      providerType: 'Local Directory',
      description: 'Local business listings provider.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: false,
        supportsVerification: false,
        maxBatchSize: 100,
        rateLimitPerMinute: 60,
        supportsPagination: true,
        requiresAuthentication: false
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    throw new NotImplementedException();
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    throw new NotImplementedException('JustDialProvider execution is not implemented in Sprint 11.');
  }
}

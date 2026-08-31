import { IProvider, ProviderMetadata, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth } from '../IProvider';
import { NotImplementedException } from './NotImplementedException';

export class CSVProvider implements IProvider {
  getMetadata(): ProviderMetadata {
    return {
      id: 'csv-import',
      name: 'CSV File Provider',
      version: '1.0.0',
      providerType: 'File',
      description: 'Ingests leads from structured CSV files.',
      capabilities: {
        supportsSearch: false,
        supportsEnrichment: false,
        supportsVerification: false,
        maxBatchSize: 10000,
        rateLimitPerMinute: 9999,
        supportsPagination: false,
        requiresAuthentication: false
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    throw new NotImplementedException();
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    throw new NotImplementedException('CSVProvider execution is not implemented in Sprint 11.');
  }
}

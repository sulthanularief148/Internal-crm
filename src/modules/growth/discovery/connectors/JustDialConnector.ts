import { BaseDiscoverySource } from '../sources/BaseDiscoverySource';
import { ConnectorContext, ConnectorRequest, ConnectorResponse } from '../../sdk/ConnectorSDK';
import { IConnectorMetadata } from '../../interfaces/ILeadConnector';
import { DiscoveryResultDTO } from '../../dto/discovery/DiscoveryDTOs';

export class JustDialConnector extends BaseDiscoverySource {
  public getMetadata(): IConnectorMetadata {
    return {
      name: 'JustDial',
      version: '1.0.0',
      type: 'Local Directory',
      supportedCountries: ['India'],
      supportedIndustries: ['Retail', 'Services', 'Contractors'],
      requiresAuth: false,
      capabilities: {
        supportsSearch: true,
        supportsCompany: true,
        supportsContact: true,
        supportsWebsite: true,
        supportsEmail: true,
        supportsPhone: true,
        supportsPagination: true,
        supportsAuthentication: false,
        supportsCountryFilter: false,
        supportsIndustryFilter: true,
        supportsRadiusSearch: false,
        supportsIncrementalSync: false
      },
      healthStatus: 'Healthy'
    };
  }

  public async search(context: ConnectorContext, request: ConnectorRequest): Promise<ConnectorResponse> {
    throw new Error('JustDial connector search not implemented. (Sprint 10 Extension Point)');
  }

  public transform(rawRecord: any): DiscoveryResultDTO {
    throw new Error('JustDial transform not implemented.');
  }
}

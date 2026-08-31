import { BaseConnector } from '../base/BaseConnector';
import { IConnectorResult, IConnectorMetadata } from '../../interfaces/ILeadConnector';
import { GrowthImportPipeline } from '../../engines/GrowthImportPipeline';

export class ManualConnector extends BaseConnector {
  private pipeline = new GrowthImportPipeline();

  constructor() {
    super('ManualConnector');
  }

  async search(context: any, request: any): Promise<any> {
    throw new Error('ManualConnector does not support search().');
  }

  async getDetails(entityId: string): Promise<IConnectorResult> {
    throw new Error('ManualConnector does not support getDetails().');
  }

  getMetadata(): IConnectorMetadata {
    return {
      name: 'Manual Entry Connector',
      version: '1.0.0',
      type: 'Internal',
      supportedCountries: ['Global'],
      supportedIndustries: ['All'],
      requiresAuth: false,
      capabilities: {
        supportsSearch: false,
        supportsCompany: true,
        supportsContact: true,
        supportsWebsite: true,
        supportsEmail: true,
        supportsPhone: true,
        supportsPagination: false,
        supportsAuthentication: false,
        supportsCountryFilter: false,
        supportsIndustryFilter: false,
        supportsRadiusSearch: false,
        supportsIncrementalSync: false
      },
      healthStatus: 'Healthy'
    };
  }

  // Adapter method to submit manual UI data to the shared pipeline
  async submitManualEntry(rawData: any, userId: string = 'System'): Promise<any> {
    return this.pipeline.runPipeline('ManualConnector', [rawData], userId);
  }
}

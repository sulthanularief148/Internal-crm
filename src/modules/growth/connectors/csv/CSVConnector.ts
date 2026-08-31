import { BaseConnector } from '../base/BaseConnector';
import { IConnectorResult, IConnectorMetadata } from '../../interfaces/ILeadConnector';
import { GrowthImportPipeline } from '../../engines/GrowthImportPipeline';

export class CSVConnector extends BaseConnector {
  private pipeline = new GrowthImportPipeline();

  constructor() {
    super('CSVConnector');
  }

  async search(context: any, request: any): Promise<any> {
    throw new Error('CSVConnector does not support search().');
  }

  async getDetails(entityId: string): Promise<IConnectorResult> {
    throw new Error('CSVConnector does not support getDetails().');
  }

  getMetadata(): IConnectorMetadata {
    return {
      name: 'CSV Connector',
      version: '1.0.0',
      type: 'Internal',
      supportedCountries: ['Global'],
      supportedIndustries: ['All'],
      requiresAuth: false,
      capabilities: {
        supportsSearch: false,
        supportsCompany: false,
        supportsContact: false,
        supportsWebsite: false,
        supportsEmail: false,
        supportsPhone: false,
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

  // Adapter method to submit parsed CSV rows to the shared pipeline
  async processCSV(rows: any[], userId: string = 'System'): Promise<any> {
    return this.pipeline.runPipeline('CSVConnector', rows, userId);
  }
}

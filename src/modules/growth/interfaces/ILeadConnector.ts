// Lead Connector Interface
// Defines the strict boundary for any external lead source (Google Maps, IndiaMart, CSV, etc.)

export interface ILeadConnectorConfig {
  connectorType: string;
  maxResults?: number;
  timeoutMs?: number;
  [key: string]: any;
}

export type ConnectorHealthStatus = 'Healthy' | 'Warning' | 'Offline' | 'Deprecated' | 'Disabled';

export interface IConnectorMetadata {
  name: string;
  version: string;
  type: string;
  supportedCountries: string[];
  supportedIndustries: string[];
  requiresAuth: boolean;
  capabilities: {
    supportsSearch: boolean;
    supportsCompany: boolean;
    supportsContact: boolean;
    supportsWebsite: boolean;
    supportsEmail: boolean;
    supportsPhone: boolean;
    supportsPagination: boolean;
    supportsAuthentication: boolean;
    supportsCountryFilter: boolean;
    supportsIndustryFilter: boolean;
    supportsRadiusSearch: boolean;
    supportsIncrementalSync: boolean;
  };
  healthStatus: ConnectorHealthStatus;
}

export interface IConnectorResult {
  rawPayload: any;
  normalizedData: {
    companyName: string;
    domain?: string;
    phone?: string;
    address?: string;
    industry?: string;
    location?: string;
  };
  metadata: {
    source: string;
    confidence: number;
    fetchedAt: string;
  };
}

export interface ILeadConnector {
  /**
   * Initializes the connector with specific configuration.
   */
  initialize(config: ILeadConnectorConfig): Promise<void>;

  /**
   * Executes a search job based on a search profile query.
   */
  search(context: any, request: any): Promise<any>;

  /**
   * Fetches specific details for a single company/entity.
   */
  getDetails(entityId: string): Promise<IConnectorResult>;

  /**
   * Returns metadata about the connector's capabilities.
   */
  getMetadata(): IConnectorMetadata;
}

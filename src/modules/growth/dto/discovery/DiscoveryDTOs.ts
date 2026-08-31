// DTO Layer for Enterprise Lead Discovery Framework

export interface DiscoveryRequestDTO {
  profileId?: number;
  sourceId: string;
  query?: string;
  location?: string;
  limit?: number;
}

export interface DiscoveryResultDTO {
  companyName?: string;
  domain?: string;
  phone?: string;
  address?: string;
  industry?: string;
  employeeCount?: string;
  revenue?: string;
  contacts?: Array<{
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    title?: string;
  }>;
}

export interface DiscoverySummaryDTO {
  jobId: number;
  status: string;
  totalRecordsFound: number;
  recordsProcessed: number;
  duplicatesFound: number;
  errorsEncountered: number;
  durationMs: number;
}

export interface ConnectorMetadataDTO {
  connectorId: string;
  name: string;
  version: string;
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
  supportedCountries: string[];
  supportedIndustries: string[];
  requiresAuth: boolean;
}

export interface SearchProfileDTO {
  id?: number;
  name: string;
  industry?: string;
  location?: string;
  radiusKm?: number;
  keywords?: string;
  country?: string;
  state?: string;
  city?: string;
  postalCode?: string;
  employeeSize?: string;
  revenueRange?: string;
  companyAge?: number;
  websiteRequired?: boolean;
  emailRequired?: boolean;
  phoneRequired?: boolean;
  linkedinRequired?: boolean;
  priority?: string;
  dailyLimit?: number;
}

export interface DiscoveryStatisticsDTO {
  companiesFound: number;
  companiesImported: number;
  companiesUpdated: number;
  companiesRejected: number;
  contactsImported: number;
  contactsRejected: number;
  duplicatePercentage: number;
  averageImportTimeMs: number;
  importSpeedRps: number;
  connectorSuccessPercentage: number;
}

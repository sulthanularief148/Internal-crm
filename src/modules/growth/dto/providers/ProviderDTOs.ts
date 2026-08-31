export interface BusinessCategoryDTO {
  primary: string;
  secondary?: string[];
}

export interface SocialProfileDTO {
  platform: string;
  url: string;
}

export interface LocationDTO {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface ContactDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  jobTitle?: string;
  socialProfiles?: SocialProfileDTO[];
}

export interface WebsiteDTO {
  url: string;
  isResponsive?: boolean;
  hasSsl?: boolean;
}

export interface CompanyDTO {
  name: string;
  website?: WebsiteDTO;
  phone?: string;
  location?: LocationDTO;
  category?: BusinessCategoryDTO;
  description?: string;
  contacts?: ContactDTO[];
  socialProfiles?: SocialProfileDTO[];
  revenueEstimated?: string;
  employeeCountEstimated?: string;
}

export interface ProviderStatisticsDTO {
  totalFound: number;
  hasMore: boolean;
  nextPageToken?: string;
}

export interface ProviderResponseV1 {
  version: 'v1';
  companies: CompanyDTO[];
  statistics: ProviderStatisticsDTO;
  metadata?: Record<string, any>;
}

export interface ProviderResponseV2 {
  version: 'v2';
  companies: CompanyDTO[];
  statistics: ProviderStatisticsDTO;
  metadata?: Record<string, any>;
  warnings?: string[];
}

export type ProviderResponseDTO = ProviderResponseV1 | ProviderResponseV2;

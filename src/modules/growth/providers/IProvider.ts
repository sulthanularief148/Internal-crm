import { ProviderResponseDTO } from '../dto/providers/ProviderDTOs';

export type ProviderHealthStatus = 'Healthy' | 'Warning' | 'Offline' | 'Deprecated' | 'Disabled';

export interface ProviderCapabilities {
  supportsSearch: boolean;
  supportsEnrichment: boolean;
  supportsVerification: boolean;
  maxBatchSize: number;
  rateLimitPerMinute: number;
  supportsPagination: boolean;
  requiresAuthentication: boolean;
}

export interface ProviderMetadata {
  id: string;
  name: string;
  version: string;
  providerType: string;
  description: string;
  capabilities: ProviderCapabilities;
}

export interface ProviderConfiguration {
  environment: 'Sandbox' | 'Production' | 'Development';
  apiKey?: string;
  oauthToken?: string;
  timeoutMs: number;
  retryCount: number;
  rateLimitPerMinute?: number;
  proxyUrl?: string;
  customHeaders?: Record<string, string>;
}

export interface ProviderContext {
  jobId: string;
  userId: string;
  timestamp: Date;
  configuration: ProviderConfiguration;
}

export interface ProviderRequest {
  query?: string;
  filters?: Record<string, any>;
  location?: string;
  limit?: number;
  offset?: number;
  rawPayload?: any;
}

export interface ProviderError {
  code: string;
  message: string;
  isTransient: boolean;
  originalError?: any;
}

export interface ProviderResult {
  success: boolean;
  data?: ProviderResponseDTO;
  error?: ProviderError;
  durationMs: number;
  metadata?: any;
}

export interface ProviderHealth {
  status: ProviderHealthStatus;
  averageResponseTimeMs: number;
  successRate: number;
  failureRate: number;
  lastSuccess?: Date;
  lastFailure?: Date;
  checkedAt: Date;
}

export interface IProvider {
  getMetadata(): ProviderMetadata;
  getHealth(): Promise<ProviderHealth>;
  execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult>;
}

// Architecture preparation for future connector configurations

export interface ConnectorConfiguration {
  id: string;
  sourceId: string;
  isActive: boolean;
  settings: ConnectorSettings;
  secrets: ConnectorSecrets;
  limits: ConnectorLimits;
}

export interface ConnectorSettings {
  baseUrl?: string;
  timeoutMs?: number;
  maxRetries?: number;
  environment?: 'sandbox' | 'production';
  customHeaders?: Record<string, string>;
}

export interface ConnectorSecrets {
  apiKey?: string;
  apiSecret?: string;
  accessToken?: string;
  refreshToken?: string;
  oauthClientId?: string;
  oauthClientSecret?: string;
}

export interface ConnectorLimits {
  requestsPerSecond: number;
  requestsPerMinute: number;
  requestsPerDay: number;
  maxBatchSize: number;
  concurrentJobs: number;
}

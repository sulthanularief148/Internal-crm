// Reusable Connector SDK

export interface ConnectorContext {
  jobId: number;
  userId: string;
  correlationId: string;
  timeoutMs: number;
}

export interface ConnectorRequest {
  query: string;
  location?: string;
  industry?: string;
  radiusKm?: number;
  limit: number;
  page?: number;
  cursor?: string;
}

export interface ConnectorResponse {
  results: any[];
  totalFound: number;
  nextPageCursor?: string;
  hasMore: boolean;
  metadata?: any;
}

export class ConnectorError extends Error {
  public code: string;
  public retryable: boolean;

  constructor(message: string, code: string, retryable: boolean = false) {
    super(message);
    this.name = 'ConnectorError';
    this.code = code;
    this.retryable = retryable;
  }
}

export interface ConnectorLogger {
  info(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  error(message: string, error?: any): void;
  debug(message: string, meta?: any): void;
}

export interface ConnectorMetrics {
  durationMs: number;
  recordsRetrieved: number;
  apiCallsMade: number;
  rateLimitRemaining?: number;
}

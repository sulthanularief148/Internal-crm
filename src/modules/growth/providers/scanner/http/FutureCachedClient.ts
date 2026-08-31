import { IHttpClient } from './IHttpClient';

export class FutureCachedClient implements IHttpClient {
  private baseClient: IHttpClient;

  constructor(baseClient: IHttpClient) {
    this.baseClient = baseClient;
  }

  public async get(url: string, headers?: Record<string, string>): Promise<{ statusCode: number; body: string; headers: Record<string, string>; }> {
    // Check cache first
    // If cache miss, call baseClient
    throw new Error('Not implemented. Designed for Redis/File caching of scans.');
  }
}

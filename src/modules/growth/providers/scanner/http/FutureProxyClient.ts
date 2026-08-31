import { IHttpClient } from './IHttpClient';

export class FutureProxyClient implements IHttpClient {
  public async get(url: string, headers?: Record<string, string>): Promise<{ statusCode: number; body: string; headers: Record<string, string>; }> {
    throw new Error('Not implemented. Designed for future proxy rotation (e.g. ScraperAPI).');
  }
}

import { IHttpClient } from './IHttpClient';

export class FutureAxiosClient implements IHttpClient {
  public async get(url: string, headers?: Record<string, string>): Promise<{ statusCode: number; body: string; headers: Record<string, string>; }> {
    throw new Error('Not implemented. Placed here for future Axios integration.');
  }
}

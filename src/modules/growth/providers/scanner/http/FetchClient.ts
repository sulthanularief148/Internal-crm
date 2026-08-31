import { IHttpClient } from './IHttpClient';

export class FetchClient implements IHttpClient {
  public async get(url: string, headers?: Record<string, string>): Promise<{ statusCode: number; body: string; headers: Record<string, string>; }> {
    const response = await fetch(url, { headers });
    const body = await response.text();
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return {
      statusCode: response.status,
      body,
      headers: responseHeaders
    };
  }
}

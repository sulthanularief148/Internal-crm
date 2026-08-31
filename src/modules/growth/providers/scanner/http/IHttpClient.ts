export interface IHttpClient {
  get(url: string, headers?: Record<string, string>): Promise<{
    statusCode: number;
    body: string;
    headers: Record<string, string>;
  }>;
}

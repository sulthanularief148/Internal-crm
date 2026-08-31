import { IHttpClient, HttpRequest, HttpResponse } from './IHttpClient';
import { TimeoutException, ProviderUnavailableException } from '../core/ProviderExceptions';

export class FetchClient implements IHttpClient {
  async execute<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timeoutId = request.timeoutMs ? setTimeout(() => controller.abort(), request.timeoutMs) : undefined;

    const url = new URL(request.url);
    if (request.params) {
      Object.keys(request.params).forEach(key => {
        if (request.params![key] !== undefined) {
          url.searchParams.append(key, request.params![key]);
        }
      });
    }

    const options: RequestInit = {
      method: request.method,
      headers: request.headers || {},
      signal: controller.signal
    };

    if (request.body && request.method !== 'GET') {
      options.body = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
    }

    try {
      const response = await fetch(url.toString(), options);
      const data = await response.json();
      
      const headers: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headers[key] = value;
      });

      return {
        status: response.status,
        data,
        headers
      };
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new TimeoutException(`Request to ${request.url} timed out after ${request.timeoutMs}ms.`);
      }
      throw new ProviderUnavailableException(`Failed to reach provider endpoint: ${error.message}`);
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  }
}

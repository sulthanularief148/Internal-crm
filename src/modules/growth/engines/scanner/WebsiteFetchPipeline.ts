import { IHttpClient } from '../../providers/scanner/http/IHttpClient';
import { EventBus } from '../../../../core/events/EventBus';

export class WebsiteFetchPipeline {
  private httpClient: IHttpClient;
  private eventBus: EventBus;

  constructor(httpClient: IHttpClient) {
    this.httpClient = httpClient;
    this.eventBus = EventBus.getInstance();
  }

  public async fetch(url: string, jobId: string): Promise<{ html: string; headers: any; responseCode: number }> {
    try {
      await this.eventBus.publish({ eventName: 'WebsiteFetchStarted', payload: { url, jobId }, timestamp: new Date().toISOString() });
      
      const response = await this.httpClient.get(url);
      
      await this.eventBus.publish({ 
        eventName: 'WebsiteFetchCompleted', 
        payload: { url, jobId, statusCode: response.statusCode },
        timestamp: new Date().toISOString()
      });

      return {
        html: response.body,
        headers: response.headers,
        responseCode: response.statusCode
      };
    } catch (error: any) {
      await this.eventBus.publish({ eventName: 'WebsiteFetchFailed', payload: { url, jobId, error: error.message }, timestamp: new Date().toISOString() });
      throw error;
    }
  }
}

import { IProvider, ProviderContext, ProviderRequest, ProviderResult } from './IProvider';
import { DiscoveryPipeline } from '../engines/discovery/DiscoveryPipeline';
import { ProviderFactory } from './core/ProviderFactory';
import { RetryPolicy } from './core/RetryPolicy';
import { RateLimiter } from './core/RateLimiter';
import { QuotaTracker } from './core/QuotaTracker';
import { ProviderException } from './core/ProviderExceptions';

export class ProviderPipeline {
  private factory: ProviderFactory;
  private discoveryPipeline: DiscoveryPipeline;
  private quotaTracker: QuotaTracker;

  constructor() {
    this.factory = new ProviderFactory();
    this.discoveryPipeline = new DiscoveryPipeline();
    this.quotaTracker = new QuotaTracker();
  }

  public async execute(providerId: string, context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    const provider = this.factory.createProvider(providerId, context.configuration);
    const maxRetries = context.configuration.retryCount || 3;
    
    // 1. Check Rate Limits & Quota
    await RateLimiter.enforceLimit(providerId, provider.getMetadata().capabilities.rateLimitPerMinute);
    await this.quotaTracker.checkQuota(providerId);

    // 2. Execution with Retry Policy
    let result: ProviderResult;
    try {
      result = await RetryPolicy.executeWithRetry(
        async () => {
          this.logAgnostic(providerId, 'Provider Request', { jobId: context.jobId, request });
          const res = await provider.execute(context, request);
          this.logAgnostic(providerId, 'Provider Response', { success: res.success, duration: res.durationMs });
          return res;
        },
        maxRetries,
        1000
      );
    } catch (error: any) {
      this.logAgnostic(providerId, 'Provider Errors', { error: error.message });
      return {
        success: false,
        error: {
          code: error instanceof ProviderException ? error.name : 'EXECUTION_FAILED',
          message: error.message,
          isTransient: error instanceof ProviderException ? error.isTransient : false,
          originalError: error
        },
        durationMs: 0
      };
    }

    // 3. Map standardized Provider DTOs into ConnectorResponse for DiscoveryPipeline
    if (result.success && result.data && result.data.companies) {
      // Consume Quota
      await this.quotaTracker.consumeQuota(providerId, 1, 1024);

      // Forward to Discovery Pipeline
      await this.discoveryPipeline.processConnectorResponse(
        parseInt(context.jobId.replace(/\D/g, '') || '0'), // Adapter for job ID
        {
          results: result.data.companies.map(c => ({
            companyName: c.name,
            domain: c.website?.url,
            phone: c.phone,
            industry: c.category?.primary,
            rawPayload: c
          })),
          totalFound: result.data.statistics.totalFound,
          hasMore: result.data.statistics.hasMore
        }
      );
    }

    return result;
  }

  private logAgnostic(providerId: string, eventName: string, payload: any): void {
  }
}

import { UsageTracker } from './UsageTracker';
import { QuotaExceededException } from './ProviderExceptions';

export class QuotaTracker {
  private usageTracker: UsageTracker;

  constructor() {
    this.usageTracker = new UsageTracker();
  }

  public async checkQuota(providerId: string, expectedCost: number = 1): Promise<void> {
    // Stub: Read from provider config / metrics to see if daily/monthly quota allows this request
    const quotaRemaining = 10000;
    if (quotaRemaining < expectedCost) {
      throw new QuotaExceededException(`Provider ${providerId} quota exceeded.`);
    }
  }

  public async consumeQuota(providerId: string, cost: number, bytes: number): Promise<void> {
    await this.usageTracker.recordUsage(providerId, cost, bytes);
  }
}

import { RateLimitException } from './ProviderExceptions';

export class RateLimiter {
  // Simple in-memory tracker for rate limiting. In production, use Redis or DB.
  private static timestamps: Record<string, number[]> = {};

  public static async enforceLimit(providerId: string, requestsPerMinute: number): Promise<void> {
    if (!this.timestamps[providerId]) {
      this.timestamps[providerId] = [];
    }

    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    // Clean up old timestamps
    this.timestamps[providerId] = this.timestamps[providerId].filter(t => t > oneMinuteAgo);

    if (this.timestamps[providerId].length >= requestsPerMinute) {
      throw new RateLimitException(`Provider ${providerId} exceeded rate limit of ${requestsPerMinute} requests/min.`);
    }

    this.timestamps[providerId].push(now);
  }
}

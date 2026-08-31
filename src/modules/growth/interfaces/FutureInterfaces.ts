// Architecture preparation for future engine extensions

export interface IScheduler {
  scheduleJob(jobId: number, cronExpression: string): Promise<void>;
  cancelJob(jobId: number): Promise<void>;
  listSchedules(): Promise<any[]>;
}

export interface IRateLimiter {
  acquirePermit(key: string): Promise<boolean>;
  releasePermit(key: string): void;
  getRemainingQuota(key: string): number;
}

export interface IRetryPolicy {
  shouldRetry(error: Error, currentAttempt: number): boolean;
  getDelayMs(currentAttempt: number): number;
}

export interface ICacheProvider {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  invalidate(key: string): Promise<void>;
}

export interface IProxyProvider {
  getNextProxy(): Promise<string>;
  reportProxyFailure(proxyUrl: string): Promise<void>;
}

export interface IThrottleProvider {
  delay(ms: number): Promise<void>;
}

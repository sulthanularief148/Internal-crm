import { ProviderException, TimeoutException, RateLimitException } from './ProviderExceptions';

export class RetryPolicy {
  public static async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelayMs: number = 1000
  ): Promise<T> {
    let attempt = 0;

    while (attempt <= maxRetries) {
      try {
        return await operation();
      } catch (error: any) {
        const isTransient = error instanceof ProviderException && error.isTransient;
        const isStandardError = error instanceof Error;
        
        // If error is completely unknown or strictly non-transient, bubble it up immediately
        if (!isTransient && error instanceof ProviderException) {
          throw error;
        }

        // If it's a transient error, or an unknown standard error we might want to retry
        if (attempt >= maxRetries) {
          throw error;
        }

        attempt++;
        const delay = baseDelayMs * Math.pow(2, attempt - 1); // Exponential backoff
        
        console.warn(`RetryPolicy: Operation failed (${error.message || 'Unknown Error'}). Retrying attempt ${attempt} in ${delay}ms...`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('RetryPolicy exhausted.');
  }
}

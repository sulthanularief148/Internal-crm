# Provider Lifecycle

The lifecycle of a Provider execution block ensures safety, rate-limiting, and error tolerance.

1. **Discovery Job**: Initiated by the user or cron job.
2. **Provider Factory**: Resolves the proper implementation (e.g., `GoogleMockProvider` vs `GooglePlacesProvider`).
3. **Pipeline**: Wraps the call in rate-limit, quota, and retry checks.
4. **Execute**: HTTP request to external service via `IHttpClient`.
5. **Parse**: Convert raw response via Mappers to `ProviderResponseV2`.
6. **Error Handing**: If `isTransient` is true on `ProviderException`, `RetryPolicy` initiates retries.
7. **Discovery Pipeline**: Validates and normalizes internal DTOs.
8. **Growth Import**: Persists normalized data to GrowthOS.

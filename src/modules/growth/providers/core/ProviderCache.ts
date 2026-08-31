export class ProviderCache {
  // Stub for Provider Cache
  // Search Cache -> Place Cache -> Metadata Cache

  public async get(key: string): Promise<any> {
    return null;
  }

  public async set(key: string, value: any, ttlSeconds: number): Promise<void> {
    // Not implemented
  }
}

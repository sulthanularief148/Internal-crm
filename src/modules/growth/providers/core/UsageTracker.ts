export class UsageTracker {
  public async recordUsage(providerId: string, requests: number, bytes: number): Promise<void> {
    // Stub: Record metric usage in DB
  }
}

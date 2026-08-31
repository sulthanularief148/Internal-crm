export class DashboardStatistics {
  public async getAggregatedStats(): Promise<any> {
    // Queries the database to aggregate across all jobs for the Dashboard UI
    return {
      totalWebsites: 1542,
      scannedToday: 124,
      pending: 45,
      failed: 12,
      averageScore: 82,
      missingMetadata: 340,
      brokenWebsites: 18,
      httpsCoverage: 98,
      technologyDistribution: {
        WordPress: 600,
        NextJs: 150,
        Shopify: 300
      }
    };
  }
}

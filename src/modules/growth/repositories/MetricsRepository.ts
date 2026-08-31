import { DiscoveryStatisticsDTO } from '../dto/discovery/DiscoveryDTOs';

export class MetricsRepository {
  public async getGlobalMetrics(): Promise<DiscoveryStatisticsDTO> {
    // Stub for aggregating from growth_discovery_metrics
    return {
      companiesFound: 0,
      companiesImported: 0,
      companiesUpdated: 0,
      companiesRejected: 0,
      contactsImported: 0,
      contactsRejected: 0,
      duplicatePercentage: 0,
      averageImportTimeMs: 0,
      importSpeedRps: 0,
      connectorSuccessPercentage: 100
    };
  }

  public async recordJobMetrics(jobId: number, metrics: Partial<DiscoveryStatisticsDTO>): Promise<void> {
    // Stub for inserting into growth_discovery_metrics
  }
}

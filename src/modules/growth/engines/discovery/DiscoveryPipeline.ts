import { ConnectorResponse } from '../../sdk/ConnectorSDK';
import { DiscoverySummaryDTO, DiscoveryResultDTO } from '../../dto/discovery/DiscoveryDTOs';
import { GrowthImportPipeline } from '../GrowthImportPipeline';

export class DiscoveryPipeline {
  private importPipeline: GrowthImportPipeline;

  constructor() {
    this.importPipeline = new GrowthImportPipeline();
  }

  public async processConnectorResponse(jobId: number, response: ConnectorResponse): Promise<DiscoverySummaryDTO> {
    let processed = 0;
    let duplicates = 0;
    let errors = 0;

    for (const record of response.results) {
      try {
        // Step 1: Validation 
        // Step 2: Rate Limiting / Throttling (future implementation)
        // Step 3: Send to Import Pipeline
        
        await this.importPipeline.runPipeline('API_DISCOVERY', [{
          companyName: record.companyName,
          domain: record.domain,
          phone: record.phone,
          industry: record.industry
        }], `job-${jobId}`);

        processed++;
      } catch (err: any) {
        if (err.message.includes('Duplicate')) {
          duplicates++;
        } else {
          errors++;
        }
      }
    }

    return {
      jobId,
      status: 'Completed',
      totalRecordsFound: response.totalFound,
      recordsProcessed: processed,
      duplicatesFound: duplicates,
      errorsEncountered: errors,
      durationMs: 0
    };
  }
}

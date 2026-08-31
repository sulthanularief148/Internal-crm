import { DiscoveryRequestDTO, DiscoverySummaryDTO } from '../../dto/discovery/DiscoveryDTOs';
import { ConnectorRegistry } from '../../connectors/ConnectorRegistry';
import { DiscoveryPipeline } from './DiscoveryPipeline';
import { DiscoveryJobRepository } from '../../repositories/DiscoveryJobRepository';
import { ConnectorContext, ConnectorRequest } from '../../sdk/ConnectorSDK';

export class LeadDiscoveryEngine {
  private registry: ConnectorRegistry;
  private pipeline: DiscoveryPipeline;
  private jobRepo: DiscoveryJobRepository;

  constructor() {
    this.registry = ConnectorRegistry.getInstance();
    this.pipeline = new DiscoveryPipeline();
    this.jobRepo = new DiscoveryJobRepository();
  }

  public async runDiscovery(request: DiscoveryRequestDTO, userId: string = 'system'): Promise<DiscoverySummaryDTO> {
    // 1. Resolve Connector
    const connector = this.registry.get(request.sourceId);

    // 2. Create Job
    const job = await this.jobRepo.createJob({
      sourceId: request.sourceId,
      profileId: request.profileId,
      createdBy: userId,
      uuid: crypto.randomUUID()
    });

    try {
      await this.jobRepo.updateJobStatus(job.id, 'Running');

      const context: ConnectorContext = {
        jobId: job.id,
        userId,
        correlationId: job.uuid,
        timeoutMs: 30000
      };

      const connectorReq: ConnectorRequest = {
        query: request.query || '',
        location: request.location,
        limit: request.limit || 50
      };

      // 3. Execute Connector
      const response = await connector.search(context, connectorReq);

      // 4. Pipe through Discovery Pipeline
      const summary = await this.pipeline.processConnectorResponse(job.id, response);

      await this.jobRepo.updateJobStatus(job.id, 'Completed');
      return summary;

    } catch (error: any) {
      await this.jobRepo.updateJobStatus(job.id, 'Failed');
      throw new Error(`Discovery failed: ${error.message}`);
    }
  }
}

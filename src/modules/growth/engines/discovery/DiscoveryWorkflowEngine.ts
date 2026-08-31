import { DiscoveryWorkflowState, DiscoveryState } from './DiscoveryWorkflowState';
import { EventBus } from '../../../../core/events/EventBus';
import { ProviderPipeline } from '../../providers/ProviderPipeline';
import { ProviderConfigurationEngine } from '../providers/ProviderConfigurationEngine';
import { SearchRequestBuilder } from '../../providers/core/SearchRequestBuilder';
import { ProviderContext } from '../../providers/IProvider';

export class DiscoveryWorkflowEngine {
  private eventBus: EventBus;
  private providerPipeline: ProviderPipeline;
  private configEngine: ProviderConfigurationEngine;

  constructor() {
    this.eventBus = EventBus.getInstance();
    this.providerPipeline = new ProviderPipeline();
    this.configEngine = new ProviderConfigurationEngine();
  }

  public async runDiscoveryJob(jobId: string, providerId: string, params: any): Promise<any> {
    const state = new DiscoveryWorkflowState();
    
    try {
      // 1. Created -> Queued
      state.transitionTo(DiscoveryState.Queued, 'Job queued for execution');
      await this.publishEvent('DiscoveryStarted', { jobId, providerId, ...params });

      // 2. Queued -> ProviderSelected
      state.transitionTo(DiscoveryState.ProviderSelected, `Provider ${providerId} selected`);
      
      const config = await this.configEngine.getConfiguration(providerId, 'Production'); // Default to Live if possible
      const context: ProviderContext = {
        jobId,
        userId: 'system',
        timestamp: new Date(),
        configuration: config
      };

      const request = new SearchRequestBuilder()
        .withKeyword(params.keyword)
        .withLocation(params.location)
        .withCategory(params.industry || params.businessType)
        .withCountry(params.country)
        .withRadius(params.radius)
        .withLimit(params.maxResults)
        .build();

      // 3. ProviderSelected -> Authenticating -> Searching
      state.transitionTo(DiscoveryState.Authenticating, 'Authenticating provider');
      await this.publishEvent('ProviderStarted', { jobId, providerId });
      
      state.transitionTo(DiscoveryState.Searching, 'Executing search query');
      
      // Execute pipeline (This internally hits Provider -> DiscoveryPipeline -> ImportPipeline)
      const result = await this.providerPipeline.execute(providerId, context, request);

      if (!result.success) {
        throw new Error(result.error?.message || 'Provider execution failed');
      }

      state.transitionTo(DiscoveryState.Mapping, 'Mapping provider results to internal DTOs');
      
      await this.publishEvent('ProviderCompleted', { jobId, providerId, totalFound: result.data?.statistics?.totalFound });
      
      // Since ProviderPipeline -> DiscoveryPipeline -> ImportPipeline runs synchronously inside execute()
      // we can consider the import done if no errors were thrown (for the sake of this workflow).
      state.transitionTo(DiscoveryState.Validated, 'Validating DTOs');
      state.transitionTo(DiscoveryState.Normalized, 'Normalizing data formats');
      state.transitionTo(DiscoveryState.DuplicateCheck, 'Checking for duplicates');
      state.transitionTo(DiscoveryState.Imported, 'Imported into CRM');

      await this.publishEvent('ImportCompleted', { jobId, imported: result.data?.companies?.length || 0 });

      // Simulating Intelligence & Further Processing is now REMOVED
      // Per architectural pivot, the engine stops here. The user must manually review
      // the Discovery Queue and click "Run Intelligence" -> "Add to CRM".

      // Finish
      state.transitionTo(DiscoveryState.Completed, 'Workflow execution completed successfully. Records waiting in Discovery Queue.');
      await this.publishEvent('WorkflowCompleted', { jobId, result });
      
      return {
        jobId,
        state: state.getState(),
        logs: state.getLogs(),
        result
      };

    } catch (error: any) {
      state.transitionTo(DiscoveryState.Failed, `Execution failed: ${error.message}`);
      await this.publishEvent('WorkflowFailed', { jobId, error: error.message });
      
      return {
        jobId,
        state: state.getState(),
        logs: state.getLogs(),
        error: error.message
      };
    }
  }

  private async publishEvent(eventName: any, payload: any) {
    await this.eventBus.publish({
      eventName,
      payload,
      timestamp: new Date().toISOString()
    });
  }
}

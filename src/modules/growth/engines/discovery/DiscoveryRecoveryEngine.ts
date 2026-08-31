import { DiscoveryWorkflowEngine } from './DiscoveryWorkflowEngine';

export class DiscoveryRecoveryEngine {
  private workflowEngine: DiscoveryWorkflowEngine;

  constructor() {
    this.workflowEngine = new DiscoveryWorkflowEngine();
  }

  public async retryJob(jobId: string, providerId: string, params: any): Promise<any> {
    return await this.workflowEngine.runDiscoveryJob(jobId + '-RETRY', providerId, params);
  }

  public classifyFailure(error: any): 'TRANSIENT' | 'FATAL' {
    const msg = error?.message?.toLowerCase() || '';
    if (msg.includes('rate limit') || msg.includes('timeout') || msg.includes('network')) {
      return 'TRANSIENT';
    }
    return 'FATAL';
  }
}

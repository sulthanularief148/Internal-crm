export enum DiscoveryState {
  Created = 'Created',
  Queued = 'Queued',
  ProviderSelected = 'ProviderSelected',
  Authenticating = 'Authenticating',
  Searching = 'Searching',
  Mapping = 'Mapping',
  Validated = 'Validated',
  Normalized = 'Normalized',
  DuplicateCheck = 'DuplicateCheck',
  Imported = 'Imported',
  CompanyIntelligence = 'CompanyIntelligence',
  WebsiteIntelligence = 'WebsiteIntelligence',
  Opportunity = 'Opportunity',
  Qualification = 'Qualification',
  ProposalRecommendation = 'ProposalRecommendation',
  WebsiteAudit = 'WebsiteAudit',
  Completed = 'Completed',
  Failed = 'Failed'
}

export class DiscoveryWorkflowState {
  private currentState: DiscoveryState;
  private logs: string[] = [];
  
  constructor() {
    this.currentState = DiscoveryState.Created;
    this.logTransition('Initialized', this.currentState);
  }

  public getState(): DiscoveryState {
    return this.currentState;
  }

  public transitionTo(newState: DiscoveryState, reason?: string): void {
    if (this.isValidTransition(this.currentState, newState)) {
      this.currentState = newState;
      this.logTransition(reason || 'Transition', newState);
    } else {
      throw new Error(`Invalid state transition from ${this.currentState} to ${newState}`);
    }
  }

  private isValidTransition(from: DiscoveryState, to: DiscoveryState): boolean {
    if (to === DiscoveryState.Failed) return true; // Can fail from anywhere
    
    const transitions: Record<DiscoveryState, DiscoveryState[]> = {
      [DiscoveryState.Created]: [DiscoveryState.Queued],
      [DiscoveryState.Queued]: [DiscoveryState.ProviderSelected],
      [DiscoveryState.ProviderSelected]: [DiscoveryState.Authenticating, DiscoveryState.Searching],
      [DiscoveryState.Authenticating]: [DiscoveryState.Searching],
      [DiscoveryState.Searching]: [DiscoveryState.Mapping],
      [DiscoveryState.Mapping]: [DiscoveryState.Validated],
      [DiscoveryState.Validated]: [DiscoveryState.Normalized],
      [DiscoveryState.Normalized]: [DiscoveryState.DuplicateCheck],
      [DiscoveryState.DuplicateCheck]: [DiscoveryState.Imported],
      [DiscoveryState.Imported]: [DiscoveryState.CompanyIntelligence],
      [DiscoveryState.CompanyIntelligence]: [DiscoveryState.WebsiteIntelligence],
      [DiscoveryState.WebsiteIntelligence]: [DiscoveryState.Opportunity],
      [DiscoveryState.Opportunity]: [DiscoveryState.Qualification],
      [DiscoveryState.Qualification]: [DiscoveryState.ProposalRecommendation],
      [DiscoveryState.ProposalRecommendation]: [DiscoveryState.WebsiteAudit],
      [DiscoveryState.WebsiteAudit]: [DiscoveryState.Completed],
      [DiscoveryState.Completed]: [],
      [DiscoveryState.Failed]: [DiscoveryState.Queued] // Retry
    };

    return transitions[from]?.includes(to) || false;
  }

  private logTransition(reason: string, state: DiscoveryState) {
    const ts = new Date().toISOString();
    this.logs.push(`[${ts}] Transitioned to ${state} - Reason: ${reason}`);
  }

  public getLogs(): string[] {
    return [...this.logs];
  }
}

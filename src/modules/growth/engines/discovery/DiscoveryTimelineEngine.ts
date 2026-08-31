import { EventBus } from '../../../../core/events/EventBus';

export interface TimelineEvent {
  eventName: string;
  timestamp: string;
}

export class DiscoveryTimelineEngine {
  private eventBus: EventBus;
  private timelines: Map<string, TimelineEvent[]> = new Map();

  constructor() {
    this.eventBus = EventBus.getInstance();
    this.setupListeners();
  }

  private setupListeners() {
    const eventsToTrack = [
      'DiscoveryStarted',
      'ProviderStarted',
      'ProviderCompleted',
      'ImportStarted',
      'ImportCompleted',
      'CompanyAnalyzed',
      'WebsiteAnalyzed',
      'OpportunityGenerated',
      'LeadQualified',
      'ProposalRecommended',
      'AuditGenerated',
      'WorkflowCompleted',
      'WorkflowFailed'
    ];

    eventsToTrack.forEach(evt => {
      this.eventBus.subscribe(evt, async (event) => {
        const jobId = event.payload.jobId;
        if (!jobId) return;

        if (!this.timelines.has(jobId)) {
          this.timelines.set(jobId, []);
        }

        this.timelines.get(jobId)!.push({
          eventName: event.eventName,
          timestamp: event.timestamp
        });
      });
    });
  }

  public getTimeline(jobId: string): TimelineEvent[] {
    return this.timelines.get(jobId) || [];
  }
}

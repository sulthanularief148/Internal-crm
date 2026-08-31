import { EventBus } from '../../../../core/events/EventBus';

export interface DiscoverySummary {
  jobId: string;
  companiesFound: number;
  companiesImported: number;
  duplicates: number;
  invalidRecords: number;
  missingWebsites: number;
  missingEmails: number;
  missingPhones: number;
  averageLeadScore: number;
  qualifiedLeads: number;
  processingDurationMs: number;
}

export class DiscoveryExecutionSummaryEngine {
  private summaries: Map<string, DiscoverySummary> = new Map();
  private eventBus: EventBus;

  constructor() {
    this.eventBus = EventBus.getInstance();
    this.setupListeners();
  }

  private setupListeners() {
    this.eventBus.subscribe('WorkflowCompleted', async (event) => {
      const jobId = event.payload.jobId;
      const result = event.payload.result;
      
      const summary: DiscoverySummary = {
        jobId,
        companiesFound: result?.data?.statistics?.totalFound || 0,
        companiesImported: result?.data?.companies?.length || 0,
        duplicates: 0, // Placeholder
        invalidRecords: 0,
        missingWebsites: result?.data?.companies?.filter((c: any) => !c.website?.url).length || 0,
        missingEmails: result?.data?.companies?.filter((c: any) => !c.email).length || 0,
        missingPhones: result?.data?.companies?.filter((c: any) => !c.phone).length || 0,
        averageLeadScore: 75, // Stub
        qualifiedLeads: Math.floor((result?.data?.companies?.length || 0) * 0.4), // Stub
        processingDurationMs: result?.durationMs || 0
      };

      this.summaries.set(jobId, summary);
    });
  }

  public getSummary(jobId: string): DiscoverySummary | null {
    return this.summaries.get(jobId) || null;
  }
}

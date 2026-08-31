export type EventName = 
  | 'DiscoveryStarted'
  | 'ProviderStarted'
  | 'ProviderCompleted'
  | 'ImportStarted'
  | 'ImportCompleted'
  | 'CompanyAnalyzed'
  | 'WebsiteAnalyzed'
  | 'OpportunityGenerated'
  | 'LeadQualified'
  | 'ProposalRecommended'
  | 'AuditGenerated'
  | 'WorkflowCompleted'
  | 'WorkflowFailed'
  | string;

export interface DomainEvent {
  eventName: EventName;
  payload: any;
  timestamp: string;
}

export type EventHandler = (event: DomainEvent) => Promise<void>;

export class EventBus {
  private static instance: EventBus;
  private listeners: Map<string, EventHandler[]> = new Map();

  private constructor() {}

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public subscribe(eventName: EventName, handler: EventHandler) {
    const handlers = this.listeners.get(eventName) || [];
    handlers.push(handler);
    this.listeners.set(eventName, handlers);
  }

  public async publish(event: DomainEvent) {
    const handlers = this.listeners.get(event.eventName);
    if (handlers) {
      await Promise.all(handlers.map(handler => handler(event)));
    }
  }
}

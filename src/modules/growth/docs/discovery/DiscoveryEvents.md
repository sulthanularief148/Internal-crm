# Discovery Events

## Event Listing
The following events are published via the `EventBus` during a Discovery Workflow:

- `DiscoveryStarted`
- `ProviderStarted`
- `ProviderCompleted`
- `ImportStarted`
- `ImportCompleted`
- `CompanyAnalyzed`
- `WebsiteAnalyzed`
- `OpportunityGenerated`
- `LeadQualified`
- `ProposalRecommended`
- `AuditGenerated`
- `WorkflowCompleted`
- `WorkflowFailed`

## Handlers
Different engines (Timeline, Summary, Orchestration) subscribe to these events to asynchronously process data without blocking the main workflow.

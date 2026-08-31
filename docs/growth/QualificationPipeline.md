# Qualification Pipeline

## Flow
`02d-LeadQualificationStage` executes after `02c-OpportunityStage`.

1. Validates that `CompanyIntelligence` and `OpportunityIntelligence` exist.
2. Synchronously passes data through `LeadQualificationEngine`.
3. Attaches `LeadQualificationDTO` to `PipelineContext`.
4. The global `ImportPipeline` triggers `CompanyImported` event.
5. `LeadQualificationRepository` parses the DTO and executes INSERT/UPDATE statements across the 9 Growth database tables.

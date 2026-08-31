# Pipeline Integration

## The Pipeline Flow
The Company Intelligence Engine integrates seamlessly into the Growth Import Pipeline as `02a-IntelligenceStage`.

Execution order:
1. `01-ValidationStage`
2. `02-NormalizationStage`
3. **`02a-IntelligenceStage`** <- NEW
4. `03-DuplicateStage`
5. `04-ImportStage`
6. `05-AuditStage`
7. `06-SummaryStage`

## Stage Responsibilities
The `IntelligenceStage` reads `context.normalizedData` (or `context.rawData`), analyzes the company using the `CompanyIntelligenceEngine`, and attaches the generated DTOs and scores to `context.intelligence`. 

It emits the `IntelligenceCompleted` event.

## Persistence
Because `companyId` is not known until `04-ImportStage`, the `IntelligenceStage` does NOT save to the database. 
Instead, the orchestrator (`ImportPipeline.ts`) listens for the `CompanyImported` event. When the company is saved and an ID is generated, the orchestrator extracts `context.intelligence` and calls `CompanyIntelligenceEngine.store()` to persist the intelligence profile, scores, and recommendations.

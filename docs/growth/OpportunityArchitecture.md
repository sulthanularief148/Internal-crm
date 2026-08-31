# Opportunity Architecture

## Overview
The Enterprise Opportunity Intelligence Engine (Sprint 5) generates actionable business opportunities by combining Company Intelligence and Website Intelligence. It operates strictly on a rule-based architecture without relying on AI or external APIs.

## Core Components
1. **OpportunityEngine**: Central orchestrator.
2. **Sub Engines**: 7 specialized engines (Service Recommendation, Budget, Timeline, Priority, Risk, Confidence, Next Action).
3. **Pipeline Integration**: Implemented via `02c-OpportunityStage`.

## Execution Flow
1. Data ingested into Pipeline context (`02a-IntelligenceStage`, `02b-WebsiteIntelligenceStage`).
2. `OpportunityStage` extracts profiles and passes them to `OpportunityEngine`.
3. `OpportunityEngine` synchronously runs Sub Engines.
4. `OpportunityDTO` is returned and appended to pipeline context.
5. On `CompanyImported`, data is persisted across 10 tables via `OpportunityRepository`.

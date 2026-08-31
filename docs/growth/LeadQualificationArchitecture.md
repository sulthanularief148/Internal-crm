# Lead Qualification Architecture

## Overview
The Lead Qualification Engine determines exactly how sales teams engage with prospects by analyzing opportunity scores, business logic, and urgency vectors.

## Core Mechanics
1. **LeadQualificationEngine**: Evaluates leads by orchestrating 8 decoupled sub-engines.
2. **Deterministic Rules**: No AI or guessing; all qualifications are strictly mapped via conditional business rules inside `growth_qualification_rules`.
3. **Event Persistence**: Stored to 9 isolated tables upon `CompanyImported`.

## Outputs
- `LeadScoreDTO`
- `SalesReadinessDTO`
- `EngagementStrategyDTO`
- `DecisionDTO`
- `SalesAssignmentDTO`
- `FollowupPlanDTO`

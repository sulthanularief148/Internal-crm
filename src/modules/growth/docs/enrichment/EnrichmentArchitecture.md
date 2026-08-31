# Enterprise Lead Enrichment Architecture

The Enrichment Engine is a modular, provider-agnostic system designed to enhance discovered company profiles with deep business intelligence.

## Core Principles
1. **Provider Isolation**: Providers only return standardized DTOs.
2. **Centralized Pipeline**: All data flows through `GrowthEnrichmentPipeline`.
3. **No Silent Overwrites**: The Merge Engine strictly respects conflict resolution strategies.
4. **Confidence Scoring**: Every field is scored for reliability based on its source.

## Engine Ecosystem
- **CompanyMetadataEngine**: Resolves business registration, revenue, and employee counts.
- **SocialProfileEngine**: Standardizes multi-platform social footprints.
- **TechnologyDetectionEngine**: Normalizes detected tech stacks.
- **DomainAnalysisEngine**: Evaluates primary domains and traffic metrics.
- **ContactDiscoveryEngine**: Normalizes decision-maker contact points.
- **ConfidenceScoreEngine**: Calculates global and field-level confidence.
- **ConflictResolutionEngine**: Detects and logs mismatched provider data.
- **MergeEngine**: Fuses the normalized data into the core CRM record.

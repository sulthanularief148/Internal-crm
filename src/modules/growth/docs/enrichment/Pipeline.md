# Enrichment Pipeline Flow

## 1. Provider Injection
Providers inject raw data into the `GrowthEnrichmentPipeline`.

## 2. Validation
The payload is structurally validated to ensure it is an object.

## 3. Normalization
Data is passed to specialized engines (Metadata, Social, Tech) to normalize into strict DTOs.

## 4. Conflict Detection
The `ConflictResolutionEngine` checks the database for existing values. If the new normalized data contradicts the existing data, a conflict is registered.

## 5. Merging
The `MergeEngine` decides what to do with the data (overwrite, keep old, merge arrays).

## 6. Scoring
The `ConfidenceScoreEngine` evaluates the source reliability and assigns scores.

## 7. Persistence
Data is finally persisted to the database.

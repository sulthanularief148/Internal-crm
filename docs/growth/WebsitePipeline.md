# Website Pipeline Integration

## Import Pipeline (GrowthOS)

The Website Intelligence Stage is embedded in the pipeline to automatically enrich imported data.

### Sequence
1. `01-Validation`
2. `02-Normalization`
3. `02a-Intelligence` (Company Intel)
4. **`02b-WebsiteIntelligence` (Website Intel)**
5. `03-Duplicate`
6. `04-Import`
7. `05-Audit`
8. `06-Summary`

## Transient Context
Like Company Intelligence, Website Intelligence results (`WebsiteAssessmentDTO`) are temporarily attached to `PipelineContext.websiteIntelligence`.

It does **not** perform any database inserts during the pipeline stage to ensure rollback safety and prevent foreign-key violations if the company insertion fails in `04-Import`.

Database persistence happens post-pipeline execution by listening to the `CompanyImported` event.

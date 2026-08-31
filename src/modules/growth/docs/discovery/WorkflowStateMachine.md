# Workflow State Machine

## Objective
To strictly govern the lifecycle of a discovery job, preventing invalid transitions and ensuring every stage is recorded.

## States
1. `Created`: Job instantiated.
2. `Queued`: Placed in processing queue.
3. `ProviderSelected`: The data source is locked.
4. `Authenticating`: Establishing provider connection.
5. `Searching`: Fetching data.
6. `Mapping`: Converting raw payload to DTOs.
7. `Validated`: Checking required fields.
8. `Normalized`: Cleaning data.
9. `DuplicateCheck`: Validating against CRM.
10. `Imported`: Lead record created.
11. `CompanyIntelligence`: Enriched company data.
12. `WebsiteIntelligence`: Processed website data.
13. `Opportunity`: Found business opportunity.
14. `Qualification`: Lead scored.
15. `ProposalRecommendation`: Initial proposal drafted.
16. `WebsiteAudit`: PDF generated.
17. `Completed`: Successful end state.
18. `Failed`: Error encountered (can occur from any state).

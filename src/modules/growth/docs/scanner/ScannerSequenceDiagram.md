# Scanner Sequence Diagram

1. Client POSTs to `/api/growth/scanner/jobs`
2. Job created in `Queued` state
3. `WebsiteFetchPipeline` executes
4. `WebsiteScanPipeline` executes
5. State updated to `Completed`

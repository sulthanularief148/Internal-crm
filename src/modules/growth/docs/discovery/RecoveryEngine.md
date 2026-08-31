# Recovery Engine

## Overview
The `DiscoveryRecoveryEngine` provides resilience to the discovery pipeline by classifying errors and orchestrating retries.

## Error Classification
- **Transient Errors**: Rate limits, timeouts, and network failures. These are safe to retry.
- **Fatal Errors**: Bad requests, missing parameters, unauthorized access. These fail immediately.

## Process
When a job fails, the engine analyzes the error. If transient, it generates a new job ID (appended with `-RETRY`) and restarts the workflow from the `Queued` state.

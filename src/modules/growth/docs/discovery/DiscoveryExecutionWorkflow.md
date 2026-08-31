# Discovery Execution Workflow

## Overview
The Discovery Execution Workflow represents the complete lifecycle of lead discovery in GrowthOS. It bridges the gap between searching for a generic keyword and injecting a qualified, audited company profile into the CRM.

## Architecture
The workflow relies on several core architectural components:
1. **DiscoveryWorkflowEngine**: Orchestrator that controls execution.
2. **EventBus**: Publishes transition events for asynchronous listeners.
3. **ProviderPipeline**: Handles the extraction and pagination from external sources.
4. **GrowthImportPipeline**: Processes standard DTOs and loads them into CRM data structures.

## End-to-End Trace
1. **Search Initiation**: The user specifies a keyword and location.
2. **Provider Selection**: System determines the optimal provider (e.g., Google Places).
3. **Execution**: The provider executes the query.
4. **Normalization**: Results are mapped to `CompanyDTO`.
5. **Import**: Duplicate checks are performed and leads are created.
6. **Intelligence Generation**: Insights and audits are generated asynchronously.

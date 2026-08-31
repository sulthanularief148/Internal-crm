# Provider Architecture

The Provider Architecture decouples external API integrations from the core business logic of GrowthOS.

## Core Flow
1. **Registry Lookup**: Engine queries `ProviderRegistry` for the requested integration.
2. **Configuration**: `ProviderConfigurationEngine` loads secrets and limits from KMS/DB.
3. **Execution**: `ProviderPipeline` initiates the call via the provider implementation.
4. **Standardization**: Provider maps external JSON to standard `ProviderDTOs`.
5. **Import Hand-off**: `ProviderPipeline` forwards the unified DTOs into the `DiscoveryPipeline` for normalization and deduplication.

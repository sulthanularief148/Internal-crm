# Provider Registry

The `ProviderRegistry` implements a Singleton pattern to hold loaded provider implementations in memory.

### Features
- **Dynamic Resolution**: `ProviderPipeline` requests an implementation via `providerId` string.
- **Capability Matching**: Allows GrowthOS to request "any provider that supports Enrichment".
- **Hot-swapping**: In a clustered environment, the registry can dynamically reload providers without restarting the NextJS server (future enhancement).

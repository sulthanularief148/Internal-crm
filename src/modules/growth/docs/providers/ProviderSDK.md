# Provider SDK

The `IProvider` SDK is the strict contract for integrations.

## Required Methods
- `getMetadata(): ProviderMetadata`
- `getHealth(): Promise<ProviderHealth>`
- `execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult>`

The SDK guarantees that the execution pipeline can interchangeably call Google Maps, LinkedIn, or an internal CSV uploader without modifying upstream Discovery logic.

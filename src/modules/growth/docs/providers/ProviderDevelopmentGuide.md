# Provider Development Guide

To add a new provider to GrowthOS, follow these steps:

1. **Create the Stub**: Create a new class extending `IProvider` in `src/modules/growth/providers/stubs/` (or implementations directory in the future).
2. **Define Metadata**: Implement `getMetadata()` explicitly outlining capabilities (e.g. `supportsEnrichment: true`).
3. **Handle Errors**: Use `NotImplementedException` during development. When building the `execute()` logic, map 429 and 5xx errors to transient `ProviderError` types.
4. **DTO Mapping**: You must strictly return `ProviderResult` wrapping `ProviderResponseDTO`. Do NOT alter the database.

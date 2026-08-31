# Provider Configuration

Configuration is managed independently of the codebase. `ProviderConfigurationEngine` acts as the single source of truth for:

- **API Keys**: Stored in environment variables, NEVER in database columns in plain text.
- **Timeouts**: Define acceptable response windows.
- **Rate Limits**: Configurable per environment (Sandbox vs. Production) to avoid overage charges.
- **Proxies**: Corporate routing endpoints.

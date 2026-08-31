# Connector SDK

All new lead sources MUST extend `BaseDiscoverySource` and implement:

1. `getMetadata()`: Return `IConnectorMetadata` detailing supported capabilities.
2. `search(context, request)`: Perform the query without mutating the database. Return `ConnectorResponse`.
3. `transform(raw)`: Transform API-specific raw json into standard `DiscoveryResultDTO`.

## Important Constraints
- **Do not import repositories** into your Connector.
- Connectors only **read** from the external world.
- Connectors MUST handle their own authentication securely via `ConnectorConfiguration` secrets.

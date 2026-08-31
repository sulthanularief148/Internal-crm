import { IConnectorMetadata, ConnectorHealthStatus } from '../interfaces/ILeadConnector';

export class ConnectorRepository {
  public async getConnectorHealth(connectorId: string): Promise<ConnectorHealthStatus> {
    // Stub for selecting from growth_discovery_connectors
    return 'Healthy';
  }

  public async updateConnectorHealth(connectorId: string, status: ConnectorHealthStatus): Promise<void> {
    // Stub for updating growth_discovery_connectors
  }
}

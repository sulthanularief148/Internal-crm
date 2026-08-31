import { ILeadConnector, ILeadConnectorConfig, IConnectorResult, IConnectorMetadata } from '../../interfaces/ILeadConnector';

export abstract class BaseConnector implements ILeadConnector {
  protected config: ILeadConnectorConfig | null = null;
  protected connectorName: string;

  constructor(connectorName: string) {
    this.connectorName = connectorName;
  }

  async initialize(config: ILeadConnectorConfig): Promise<void> {
    this.config = config;
  }

  abstract search(context: any, request: any): Promise<any>;
  abstract getDetails(entityId: string): Promise<IConnectorResult>;
  abstract getMetadata(): IConnectorMetadata;
}

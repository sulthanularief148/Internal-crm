import { IDiscoverySource } from './IDiscoverySource';
import { ConnectorContext, ConnectorRequest, ConnectorResponse, ConnectorError } from '../../sdk/ConnectorSDK';
import { IConnectorMetadata } from '../../interfaces/ILeadConnector';
import { DiscoveryResultDTO } from '../../dto/discovery/DiscoveryDTOs';

export abstract class BaseDiscoverySource implements IDiscoverySource {
  abstract getMetadata(): IConnectorMetadata;
  
  abstract search(context: ConnectorContext, request: ConnectorRequest): Promise<ConnectorResponse>;
  
  abstract transform(rawRecord: any): DiscoveryResultDTO;
  
  async validateConnection(): Promise<boolean> {
    // Default implementation assumes valid. Connectors requiring auth should override this.
    return true;
  }

  protected createError(message: string, code: string, retryable: boolean = false): ConnectorError {
    return new ConnectorError(message, code, retryable);
  }
}

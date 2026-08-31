import { ConnectorContext, ConnectorRequest, ConnectorResponse } from '../../sdk/ConnectorSDK';
import { IConnectorMetadata } from '../../interfaces/ILeadConnector';
import { DiscoveryResultDTO } from '../../dto/discovery/DiscoveryDTOs';

export interface IDiscoverySource {
  getMetadata(): IConnectorMetadata;
  search(context: ConnectorContext, request: ConnectorRequest): Promise<ConnectorResponse>;
  transform(rawRecord: any): DiscoveryResultDTO;
  validateConnection(): Promise<boolean>;
}

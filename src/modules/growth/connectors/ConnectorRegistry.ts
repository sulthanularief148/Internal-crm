import { ILeadConnector } from '../interfaces/ILeadConnector';

export class ConnectorRegistry {
  private static instance: ConnectorRegistry;
  private connectors: Map<string, ILeadConnector> = new Map();

  private constructor() {}

  public static getInstance(): ConnectorRegistry {
    if (!ConnectorRegistry.instance) {
      ConnectorRegistry.instance = new ConnectorRegistry();
    }
    return ConnectorRegistry.instance;
  }

  public register(name: string, connector: ILeadConnector): void {
    this.connectors.set(name, connector);
  }

  public get(name: string): ILeadConnector {
    const connector = this.connectors.get(name);
    if (!connector) {
      throw new Error(`Connector '${name}' not found in registry.`);
    }
    return connector;
  }

  public list(): string[] {
    return Array.from(this.connectors.keys());
  }

  public has(name: string): boolean {
    return this.connectors.has(name);
  }
}

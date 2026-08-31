import { IProvider, ProviderMetadata } from './IProvider';

export class ProviderRegistry {
  private static instance: ProviderRegistry;
  private providers: Map<string, IProvider> = new Map();

  private constructor() {}

  public static getInstance(): ProviderRegistry {
    if (!ProviderRegistry.instance) {
      ProviderRegistry.instance = new ProviderRegistry();
    }
    return ProviderRegistry.instance;
  }

  public register(providerId: string, provider: IProvider): void {
    if (this.providers.has(providerId)) {
      console.warn(`Provider ${providerId} is already registered. Overwriting.`);
    }
    this.providers.set(providerId, provider);
  }

  public remove(providerId: string): void {
    this.providers.delete(providerId);
  }

  public resolve(providerId: string): IProvider {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider ${providerId} not found in registry.`);
    }
    return provider;
  }

  public listAll(): ProviderMetadata[] {
    return Array.from(this.providers.values()).map(p => p.getMetadata());
  }

  public findByCapability(capability: keyof ProviderMetadata['capabilities']): ProviderMetadata[] {
    return this.listAll().filter(metadata => metadata.capabilities[capability] === true);
  }
}

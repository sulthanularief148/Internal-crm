import { IProvider, ProviderConfiguration } from '../../providers/IProvider';
import { InvalidConfigurationException } from './ProviderExceptions';
// We will import implementations dynamically or via a mapping
// Stub imports for now
import { GooglePlacesProvider } from '../implementations/google/GooglePlacesProvider';
import { GoogleMockProvider } from '../implementations/google/GoogleMockProvider';

export class ProviderFactory {
  
  public createProvider(providerId: string, config: ProviderConfiguration): IProvider {
    switch (providerId) {
      case 'google-places':
        const apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
        return config.environment === 'Production' && apiKey.length > 10
          ? new GooglePlacesProvider(config)
          : new GoogleMockProvider(config);
      
      // Future providers
      case 'indiamart':
      case 'linkedin':
      default:
        throw new InvalidConfigurationException(`Provider factory does not support providerId: ${providerId}`);
    }
  }
}

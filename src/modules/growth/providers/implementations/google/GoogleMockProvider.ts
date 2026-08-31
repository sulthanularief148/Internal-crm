import { IProvider, ProviderConfiguration, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth, ProviderMetadata } from '../../../providers/IProvider';
import { ProviderResponseV2 } from '../../../dto/providers/ProviderDTOs';

export class GoogleMockProvider implements IProvider {
  private config: ProviderConfiguration;

  constructor(config: ProviderConfiguration) {
    this.config = config;
  }

  getMetadata(): ProviderMetadata {
    return {
      id: 'google-places-mock',
      name: 'Google Places API (Mock)',
      version: '2.0.0',
      providerType: 'Places',
      description: 'Mock implementation of Google Places API for Development.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: true,
        supportsVerification: true,
        maxBatchSize: 20,
        rateLimitPerMinute: 60,
        supportsPagination: true,
        requiresAuthentication: false
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    return {
      status: 'Healthy',
      averageResponseTimeMs: 15,
      successRate: 100,
      failureRate: 0,
      checkedAt: new Date()
    };
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    const startTime = Date.now();
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const responseDto: ProviderResponseV2 = {
      version: 'v2',
      companies: [
        {
          name: 'Mock WebFarm Technology',
          phone: '+91 9876543210',
          website: { url: 'https://mock.webfarm.com', hasSsl: true },
          category: { primary: 'Software Company', secondary: ['IT Services'] },
          location: { address: '123 Mock St, Chennai', city: 'Chennai', country: 'India' }
        },
        {
          name: 'Mock Alpha Logistics',
          phone: '+91 8888888888',
          website: { url: 'https://mock.alphalogistics.com', hasSsl: true },
          category: { primary: 'Logistics', secondary: ['Shipping'] },
          location: { address: '456 Mock Ave, Mumbai', city: 'Mumbai', country: 'India' }
        }
      ],
      statistics: {
        totalFound: 2,
        hasMore: false
      },
      warnings: ['This is a mocked response. No actual API was called.']
    };

    return {
      success: true,
      data: responseDto,
      durationMs: Date.now() - startTime,
      metadata: { source: 'GoogleMockProvider' }
    };
  }
}

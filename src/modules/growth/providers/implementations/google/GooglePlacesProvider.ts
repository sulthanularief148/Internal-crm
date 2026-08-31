import { IProvider, ProviderConfiguration, ProviderContext, ProviderRequest, ProviderResult, ProviderHealth, ProviderMetadata } from '../../../providers/IProvider';
import { IHttpClient } from '../../http/IHttpClient';
import { FetchClient } from '../../http/FetchClient';
import { GoogleCompanyMapper } from './mappers/GoogleCompanyMapper';
import { ProviderResponseV2 } from '../../../dto/providers/ProviderDTOs';
import { AuthenticationException, QuotaExceededException, ProviderUnavailableException } from '../../core/ProviderExceptions';

export class GooglePlacesProvider implements IProvider {
  private config: ProviderConfiguration;
  private httpClient: FetchClient; // Should be IHttpClient but I'll use FetchClient directly for now or inject it. Let's just instantiate FetchClient.

  constructor(config: ProviderConfiguration) {
    this.config = config;
    this.httpClient = new FetchClient();
  }

  getMetadata(): ProviderMetadata {
    return {
      id: 'google-places',
      name: 'Google Places API',
      version: '2.0.0',
      providerType: 'Places',
      description: 'Official Google Places API Integration.',
      capabilities: {
        supportsSearch: true,
        supportsEnrichment: true,
        supportsVerification: true,
        maxBatchSize: 20, // Google Places Text Search returns up to 20 per page
        rateLimitPerMinute: this.config.rateLimitPerMinute || 60,
        supportsPagination: true,
        requiresAuthentication: true
      }
    };
  }

  async getHealth(): Promise<ProviderHealth> {
    return {
      status: 'Healthy',
      averageResponseTimeMs: 0,
      successRate: 100,
      failureRate: 0,
      checkedAt: new Date()
    };
  }

  async execute(context: ProviderContext, request: ProviderRequest): Promise<ProviderResult> {
    const apiKey = this.config.apiKey;
    if (!apiKey) {
      throw new AuthenticationException('Google Places API key is missing.');
    }

    const startTime = Date.now();
    try {
      // 1. Search Query
      const queryParams: Record<string, string> = {
        key: apiKey,
        query: request.query || 'businesses',
      };
      
      if (request.location) {
        queryParams.location = request.location;
        if (request.filters?.radius) {
          queryParams.radius = request.filters.radius.toString();
        }
      }

      if (request.filters?.pageToken) {
        queryParams.pagetoken = request.filters.pageToken;
      }

      const searchResponse = await this.httpClient.execute<any>({
        url: 'https://maps.googleapis.com/maps/api/place/textsearch/json',
        method: 'GET',
        params: queryParams,
        timeoutMs: this.config.timeoutMs
      });

      if (searchResponse.data.status === 'OVER_QUERY_LIMIT') {
        throw new QuotaExceededException('Google Places API quota exceeded.');
      }

      if (searchResponse.data.status === 'REQUEST_DENIED') {
        throw new AuthenticationException('Google Places API request denied. Check API key.');
      }
      
      const places = searchResponse.data.results || [];
      const nextPageToken = searchResponse.data.next_page_token;

      // 2. Fetch Details (since Text Search doesn't return phone/website by default)
      const companies = [];
      for (const place of places) {
        const detailsResponse = await this.httpClient.execute<any>({
          url: 'https://maps.googleapis.com/maps/api/place/details/json',
          method: 'GET',
          params: {
            key: apiKey,
            place_id: place.place_id,
            fields: 'name,formatted_address,international_phone_number,formatted_phone_number,website,types,geometry,editorial_summary'
          },
          timeoutMs: this.config.timeoutMs
        });
        
        if (detailsResponse.data.result) {
          companies.push(GoogleCompanyMapper.map(detailsResponse.data.result));
        } else {
          companies.push(GoogleCompanyMapper.map(place));
        }
      }

      const responseDto: ProviderResponseV2 = {
        version: 'v2',
        companies,
        statistics: {
          totalFound: companies.length,
          hasMore: !!nextPageToken,
          nextPageToken
        }
      };

      return {
        success: true,
        data: responseDto,
        durationMs: Date.now() - startTime
      };

    } catch (error: any) {
      if (error.name === 'AuthenticationException' || error.name === 'QuotaExceededException') {
        throw error; // Let specific errors bubble up
      }
      throw new ProviderUnavailableException(`Google Places Provider execution failed: ${error.message}`);
    }
  }
}

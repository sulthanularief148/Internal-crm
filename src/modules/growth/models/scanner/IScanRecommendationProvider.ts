import { WebsiteScanContext } from './WebsiteScanContext';

export interface IScanRecommendationProvider {
  generateRecommendations(context: WebsiteScanContext): Promise<string[]>;
}

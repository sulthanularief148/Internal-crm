import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';

export class AnalyticsDetector {
  public detect(context: WebsiteScanContext): any[] {
    const analytics = [];
    if (context.rawHtml.includes('googletagmanager.com')) {
      analytics.push({ name: 'Google Tag Manager', category: 'Analytics', confidence: 100 });
    }
    return analytics;
  }
}

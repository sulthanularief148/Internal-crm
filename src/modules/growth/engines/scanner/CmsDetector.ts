import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';

export class CmsDetector {
  public detect(context: WebsiteScanContext): any[] {
    const cms = [];
    if (context.rawHtml.includes('wp-content')) {
      cms.push({ name: 'WordPress', category: 'CMS', confidence: 100 });
    }
    return cms;
  }
}

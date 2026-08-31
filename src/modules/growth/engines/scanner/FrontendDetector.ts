import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';

export class FrontendDetector {
  public detect(context: WebsiteScanContext): any[] {
    const frontend = [];
    if (context.rawHtml.includes('__NEXT_DATA__')) {
      frontend.push({ name: 'Next.js', category: 'Frontend', confidence: 100 });
    }
    return frontend;
  }
}

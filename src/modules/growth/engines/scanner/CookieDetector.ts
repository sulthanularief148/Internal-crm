import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { TechnologyDTO } from '../../models/scanner/TechnologyDTO';

export class CookieDetector {
  public detect(context: WebsiteScanContext): TechnologyDTO[] {
    return [];
  }
}

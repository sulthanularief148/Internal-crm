import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { FindingDTO } from '../../models/scanner/FindingDTO';

export class AccessibilityScoreEngine {
  public calculate(context: WebsiteScanContext): FindingDTO[] {
    const findings: FindingDTO[] = [];
    // e.g. checking alt texts on images, ARIA labels, contrast ratios (if possible via HTML)
    return findings;
  }
}

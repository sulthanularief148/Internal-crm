import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { FindingDTO } from '../../models/scanner/FindingDTO';

export class ContentScoreEngine {
  public calculate(context: WebsiteScanContext): FindingDTO[] {
    const findings: FindingDTO[] = [];
    // e.g. Thin content, heading structure (H1, H2 order), readability (if measurable easily)
    return findings;
  }
}

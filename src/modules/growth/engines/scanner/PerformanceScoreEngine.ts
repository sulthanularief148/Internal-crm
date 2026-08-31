import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { FindingDTO } from '../../models/scanner/FindingDTO';

export class PerformanceScoreEngine {
  public calculate(context: WebsiteScanContext): FindingDTO[] {
    const findings: FindingDTO[] = [];
    // e.g. TTFB, total load time (if passed in context), unminified assets, lack of compression
    return findings;
  }
}

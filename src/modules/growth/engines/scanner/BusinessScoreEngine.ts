import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { FindingDTO } from '../../models/scanner/FindingDTO';

export class BusinessScoreEngine {
  public calculate(context: WebsiteScanContext): FindingDTO[] {
    const findings: FindingDTO[] = [];
    // e.g. presence of contact info, privacy policy, terms of service, social links
    return findings;
  }
}

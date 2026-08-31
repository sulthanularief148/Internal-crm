import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { FindingDTO } from '../../models/scanner/FindingDTO';

export class SecurityScoreEngine {
  public calculate(context: WebsiteScanContext): FindingDTO[] {
    const findings: FindingDTO[] = [];
    // e.g. checking security headers like CSP, HSTS, X-Frame-Options
    if (!context.headers['strict-transport-security']) {
      findings.push({
        category: 'Security',
        severity: 'Medium',
        confidence: 100,
        title: 'Missing HSTS Header',
        description: 'HTTP Strict Transport Security is not enabled.',
        recommendation: 'Add the Strict-Transport-Security header.'
      });
    }
    return findings;
  }
}

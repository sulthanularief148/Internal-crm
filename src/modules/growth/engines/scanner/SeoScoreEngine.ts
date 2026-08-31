import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { FindingDTO } from '../../models/scanner/FindingDTO';

export class SeoScoreEngine {
  public calculate(context: WebsiteScanContext): FindingDTO[] {
    const findings: FindingDTO[] = [];
    // Deterministic SEO checks (e.g. Meta title, descriptions, canonicals, schema.org)
    if (!context.rawHtml.includes('<title>')) {
      findings.push({
        category: 'SEO',
        severity: 'High',
        confidence: 100,
        title: 'Missing Title Tag',
        description: 'The page does not contain a <title> tag.',
        recommendation: 'Add a descriptive <title> tag to the <head> of the document.'
      });
    }
    return findings;
  }
}

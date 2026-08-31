import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { SeoScoreEngine } from './SeoScoreEngine';
import { AccessibilityScoreEngine } from './AccessibilityScoreEngine';
import { SecurityScoreEngine } from './SecurityScoreEngine';
import { PerformanceScoreEngine } from './PerformanceScoreEngine';
import { ContentScoreEngine } from './ContentScoreEngine';
import { TechnicalScoreEngine } from './TechnicalScoreEngine';
import { BusinessScoreEngine } from './BusinessScoreEngine';
import { FindingDTO } from '../../models/scanner/FindingDTO';

export class WebsiteHealthEngine {
  private seoEngine = new SeoScoreEngine();
  private accessibilityEngine = new AccessibilityScoreEngine();
  private securityEngine = new SecurityScoreEngine();
  private performanceEngine = new PerformanceScoreEngine();
  private contentEngine = new ContentScoreEngine();
  private technicalEngine = new TechnicalScoreEngine();
  private businessEngine = new BusinessScoreEngine();

  public calculateHealth(context: WebsiteScanContext): void {
    const allFindings: FindingDTO[] = [
      ...this.seoEngine.calculate(context),
      ...this.accessibilityEngine.calculate(context),
      ...this.securityEngine.calculate(context),
      ...this.performanceEngine.calculate(context),
      ...this.contentEngine.calculate(context),
      ...this.technicalEngine.calculate(context),
      ...this.businessEngine.calculate(context)
    ];

    context.findings = [...context.findings, ...allFindings];
    
    // In a real scenario, calculate numerical scores based on findings vs growth_scan_rules
    context.scores = {
      overall: 85,
      seo: 80,
      accessibility: 90,
      security: 70,
      performance: 85,
      content: 95,
      technical: 88,
      business: 92
    };
  }
}

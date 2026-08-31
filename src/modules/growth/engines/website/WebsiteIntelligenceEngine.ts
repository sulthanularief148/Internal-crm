import { WebsiteIntelligenceRepository } from '../../repositories/WebsiteIntelligenceRepository';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';
import { SEOAssessmentEngine } from './SEOAssessmentEngine';
import { PerformanceAssessmentEngine } from './PerformanceAssessmentEngine';
import { AccessibilityAssessmentEngine } from './AccessibilityAssessmentEngine';
import { SecurityAssessmentEngine } from './SecurityAssessmentEngine';
import { BusinessUXAssessmentEngine } from './BusinessUXAssessmentEngine';
import { TechnicalAssessmentEngine } from './TechnicalAssessmentEngine';

export class WebsiteIntelligenceEngine {
  private seo = new SEOAssessmentEngine();
  private performance = new PerformanceAssessmentEngine();
  private accessibility = new AccessibilityAssessmentEngine();
  private security = new SecurityAssessmentEngine();
  private business = new BusinessUXAssessmentEngine();
  private technical = new TechnicalAssessmentEngine();

  constructor(private repo: WebsiteIntelligenceRepository) {}

  async analyze(websiteUrl: string, rawData: any): Promise<WebsiteAssessmentDTO> {
    const seoResult = await this.seo.evaluate(websiteUrl, rawData);
    const perfResult = await this.performance.evaluate(websiteUrl, rawData);
    const accResult = await this.accessibility.evaluate(websiteUrl, rawData);
    const secResult = await this.security.evaluate(websiteUrl, rawData);
    const busResult = await this.business.evaluate(websiteUrl, rawData);
    const techResult = await this.technical.evaluate(websiteUrl, rawData);

    const overallScore = Math.round(
      (seoResult.score + perfResult.score + accResult.score + secResult.score + busResult.score + techResult.score) / 6
    );

    const overallConfidence = Math.round(
      (seoResult.confidence + perfResult.confidence + accResult.confidence + secResult.confidence + busResult.confidence + techResult.confidence) / 6
    );

    let priority: 'High' | 'Medium' | 'Low' = 'Low';
    if (overallScore < 50) priority = 'High'; // Low score = High priority to fix/sell services
    else if (overallScore < 75) priority = 'Medium';

    return {
      seo: seoResult,
      performance: perfResult,
      accessibility: accResult,
      security: secResult,
      businessUX: busResult,
      technical: techResult,
      overallScore,
      overallConfidence,
      priority
    };
  }

  async store(companyId: number, websiteUrl: string, assessment: WebsiteAssessmentDTO): Promise<void> {
    try {
      const websiteId = await this.repo.getOrCreateProfile(companyId, websiteUrl);
      await this.repo.saveScores(websiteId, assessment);
      await this.repo.saveAssessments(websiteId, assessment);
      await this.repo.saveFindingsAndRecommendations(websiteId, assessment);
    } catch (e) {
      console.error('Failed to store website intelligence:', e);
    }
  }
}

import { IWebsiteAssessmentEngine, AssessmentResultDTO, Finding } from '../../models/WebsiteIntelligenceDTO';

export class TechnicalAssessmentEngine implements IWebsiteAssessmentEngine {
  async evaluate(websiteUrl: string, rawData: any): Promise<AssessmentResultDTO> {
    const findings: Finding[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let score = 50;

    if (rawData?.analyticsPresent) {
      score += 25;
      findings.push({ type: 'Success', message: 'Analytics tracking detected.' });
    } else {
      recommendations.push('Integrate web analytics (e.g. Google Analytics).');
    }

    if (rawData?.robotsTxtPresent) {
      score += 15;
      findings.push({ type: 'Success', message: 'Robots.txt is configured.' });
    } else {
      recommendations.push('Configure robots.txt.');
    }

    if (rawData?.sitemapPresent) {
      score += 10;
      findings.push({ type: 'Success', message: 'Sitemap found.' });
    } else {
      recommendations.push('Generate and submit an XML sitemap.');
    }

    return {
      score,
      confidence: 60,
      findings,
      warnings,
      recommendations
    };
  }
}

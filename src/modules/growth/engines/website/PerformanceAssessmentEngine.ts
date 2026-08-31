import { IWebsiteAssessmentEngine, AssessmentResultDTO, Finding } from '../../models/WebsiteIntelligenceDTO';

export class PerformanceAssessmentEngine implements IWebsiteAssessmentEngine {
  async evaluate(websiteUrl: string, rawData: any): Promise<AssessmentResultDTO> {
    const findings: Finding[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let score = 50;

    // Simulated checks based on raw data
    if (rawData?.cdnUsed) {
      score += 25;
      findings.push({ type: 'Success', message: 'CDN usage detected.' });
    } else {
      warnings.push('No CDN detected.');
      recommendations.push('Implement a CDN (e.g., Cloudflare) for faster load times.');
    }

    if (rawData?.responsive) {
      score += 25;
      findings.push({ type: 'Success', message: 'Website is responsive.' });
    } else {
      warnings.push('Mobile responsiveness not confirmed.');
      recommendations.push('Ensure the website is fully responsive for mobile devices.');
    }

    return {
      score,
      confidence: 50,
      findings,
      warnings,
      recommendations
    };
  }
}

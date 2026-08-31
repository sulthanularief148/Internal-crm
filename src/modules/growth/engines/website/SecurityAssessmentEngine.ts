import { IWebsiteAssessmentEngine, AssessmentResultDTO, Finding } from '../../models/WebsiteIntelligenceDTO';

export class SecurityAssessmentEngine implements IWebsiteAssessmentEngine {
  async evaluate(websiteUrl: string, rawData: any): Promise<AssessmentResultDTO> {
    const findings: Finding[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let score = 0;

    if (websiteUrl.startsWith('https://')) {
      score += 70;
      findings.push({ type: 'Success', message: 'HTTPS is enforced.' });
    } else {
      warnings.push('Website is not using HTTPS.');
      recommendations.push('Enforce SSL/HTTPS immediately.');
    }

    if (rawData?.securityHeadersPresent) {
      score += 30;
      findings.push({ type: 'Success', message: 'Security headers present.' });
    } else {
      recommendations.push('Implement standard security headers (HSTS, X-Frame-Options).');
    }

    return {
      score,
      confidence: 80,
      findings,
      warnings,
      recommendations
    };
  }
}

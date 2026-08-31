import { IWebsiteAssessmentEngine, AssessmentResultDTO, Finding } from '../../models/WebsiteIntelligenceDTO';

export class BusinessUXAssessmentEngine implements IWebsiteAssessmentEngine {
  async evaluate(websiteUrl: string, rawData: any): Promise<AssessmentResultDTO> {
    const findings: Finding[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let score = 30;

    if (rawData?.contactPagePresent) {
      score += 20;
      findings.push({ type: 'Success', message: 'Contact page found.' });
    } else {
      warnings.push('Contact page may be missing.');
      recommendations.push('Ensure a clear Contact Us page exists.');
    }

    if (rawData?.privacyPolicyPresent) {
      score += 20;
      findings.push({ type: 'Success', message: 'Privacy Policy found.' });
    } else {
      recommendations.push('Add a Privacy Policy for compliance.');
    }

    if (rawData?.socialLinks?.length > 0) {
      score += 30;
      findings.push({ type: 'Success', message: 'Social links found.' });
    } else {
      recommendations.push('Add links to company social media profiles.');
    }

    return {
      score,
      confidence: 70,
      findings,
      warnings,
      recommendations
    };
  }
}

import { IWebsiteAssessmentEngine, AssessmentResultDTO, Finding } from '../../models/WebsiteIntelligenceDTO';

export class SEOAssessmentEngine implements IWebsiteAssessmentEngine {
  async evaluate(websiteUrl: string, rawData: any): Promise<AssessmentResultDTO> {
    const findings: Finding[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let score = 50; // Base score

    if (rawData?.metaTitle) {
      score += 20;
      findings.push({ type: 'Success', message: 'Meta Title is present.' });
    } else {
      warnings.push('Missing Meta Title.');
      recommendations.push('Implement Meta Titles for all pages.');
    }

    if (rawData?.metaDescription) {
      score += 20;
      findings.push({ type: 'Success', message: 'Meta Description is present.' });
    } else {
      warnings.push('Missing Meta Description.');
      recommendations.push('Implement Meta Descriptions.');
    }

    if (rawData?.structuredData) {
      score += 10;
      findings.push({ type: 'Success', message: 'Structured Data found.' });
    } else {
      recommendations.push('Add Schema.org structured data.');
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

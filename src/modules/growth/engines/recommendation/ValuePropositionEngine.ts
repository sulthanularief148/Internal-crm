import { RecommendationComponentDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class ValuePropositionEngine {
  evaluate(company: CompanyIntelligenceDTO): RecommendationComponentDTO<{ valuePropositions: string[] }> {
    let valuePropositions = ['Accelerated digital growth', 'Improved technical foundation'];

    if (company.businessCategory === 'Enterprise') {
      valuePropositions = [
        'Secure, compliant, and scalable architecture',
        'Legacy system modernization without downtime',
        'Data-driven operational efficiency'
      ];
    } else if (company.businessCategory === 'Startup') {
      valuePropositions = [
        'Rapid time-to-market for MVP',
        'Cost-effective scaling architecture',
        'Investor-ready tech stack'
      ];
    }

    return {
      reason: 'Value proposition matched to enterprise scale vs startup speed.',
      evidence: [],
      confidence: 90,
      data: { valuePropositions }
    };
  }
}

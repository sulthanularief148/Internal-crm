import { RecommendationComponentDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class PainPointEngine {
  evaluate(company: CompanyIntelligenceDTO): RecommendationComponentDTO<{ painPoints: string[] }> {
    let painPoints = ['Outdated technology', 'Inefficient manual processes'];

    if (company.industry === 'Healthcare') {
      painPoints = ['HIPAA Compliance risks', 'Patient data silos', 'Legacy EHR integration difficulties'];
    } else if (company.industry === 'Logistics') {
      painPoints = ['Supply chain blind spots', 'Fleet tracking latency', 'High manual overhead'];
    } else if (company.businessCategory === 'Enterprise') {
      painPoints = ['Technical debt slowing innovation', 'Security vulnerability risks', 'Vendor lock-in'];
    }

    return {
      reason: 'Pain points fetched from industry playbook standards.',
      evidence: [`Industry: ${company.industry}`],
      confidence: 85,
      data: { painPoints }
    };
  }
}

import { RecommendationComponentDTO, EngagementModelDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class EngagementModelEngine {
  evaluate(company: CompanyIntelligenceDTO): RecommendationComponentDTO<EngagementModelDTO> {
    let modelType: EngagementModelDTO['modelType'] = 'Fixed Price';
    let recommendedTeam = ['Project Manager', 'Lead Developer', 'QA Engineer'];
    const evidence: string[] = [];

    if (company.businessCategory === 'Enterprise' || company.companySize === '1000+') {
      modelType = 'Strategic Partnership';
      recommendedTeam = ['Enterprise Architect', 'Delivery Director', 'Senior Engineers', 'Business Analyst'];
      evidence.push('Enterprise clients demand strategic partnerships and heavy governance.');
    } else if (company.businessCategory === 'Startup') {
      modelType = 'Time & Materials';
      recommendedTeam = ['Agile Coach', 'Full Stack Developer', 'UX Designer'];
      evidence.push('Startups require agile pivots favoring T&M models.');
    }

    return {
      reason: 'Engagement model derived from organizational scale and predictability requirements.',
      evidence,
      confidence: 90,
      data: { modelType, recommendedTeam }
    };
  }
}

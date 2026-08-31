import { QualificationResultDTO, EngagementStrategyDTO } from '../../models/LeadQualificationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class EngagementStrategyEngine {
  evaluate(company: CompanyIntelligenceDTO): QualificationResultDTO<EngagementStrategyDTO> {
    let strategyName = 'Standard Nurture';
    let description = 'Standard automated email and follow-up sequences.';

    if (company.businessCategory === 'Enterprise') {
      strategyName = 'Strategic Account Based Marketing (ABM)';
      description = 'High touch, personalized outreach involving executive sponsors.';
    } else if (company.businessCategory === 'Mid-Market') {
      strategyName = 'Targeted Outbound';
      description = 'Direct sales outreach via LinkedIn and Email sequences.';
    }

    return {
      reason: 'Engagement strategy matched to company size category.',
      evidence: [`Company category is ${company.businessCategory}`],
      confidence: 90,
      data: { strategyName, description }
    };
  }
}

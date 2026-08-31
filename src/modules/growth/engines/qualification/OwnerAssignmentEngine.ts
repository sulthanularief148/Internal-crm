import { QualificationResultDTO, SalesAssignmentDTO, Temperature } from '../../models/LeadQualificationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class OwnerAssignmentEngine {
  evaluate(temperature: Temperature, company: CompanyIntelligenceDTO): QualificationResultDTO<SalesAssignmentDTO> {
    let recommendedRole: SalesAssignmentDTO['recommendedRole'] = 'Sales Executive';
    let reason = 'Standard sales routing.';

    if (company.businessCategory === 'Enterprise' || company.companySize === '1000+') {
      recommendedRole = 'Enterprise Consultant';
      reason = 'Enterprise scale targets require specialized handling.';
      if (temperature === 'Very Hot' || temperature === 'Hot') {
        recommendedRole = 'Founder';
        reason = 'High profile enterprise targets mandate Founder involvement.';
      }
    } else if (company.businessCategory === 'Startup' && temperature === 'Very Hot') {
      recommendedRole = 'CEO';
      reason = 'Fast moving startups require rapid high-level engagement.';
    }

    return {
      reason: 'Assignment evaluated on company size and lead temperature.',
      evidence: [`Size: ${company.businessCategory}, Temp: ${temperature}`],
      confidence: 80,
      data: { recommendedRole, reason }
    };
  }
}

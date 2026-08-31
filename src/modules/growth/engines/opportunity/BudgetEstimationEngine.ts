import { EngineResultDTO, BudgetEstimateDTO, ServiceRecommendationDTO } from '../../models/OpportunityIntelligenceDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class BudgetEstimationEngine {
  evaluate(company: CompanyIntelligenceDTO, services: ServiceRecommendationDTO[]): EngineResultDTO<BudgetEstimateDTO> {
    let base = 0;
    
    // Configurable base per service (mocking rule application)
    for (const service of services) {
      if (service.category === 'Enterprise Software') base += 25000;
      else if (service.category === 'Web Development') base += 5000;
      else if (service.category === 'Marketing') base += 2000;
      else base += 3000;
    }

    // Company Size / Industry Multiplier
    let multiplier = 1.0;
    if (company.businessCategory === 'Enterprise') multiplier = 2.5;
    if (company.businessCategory === 'Mid-Market') multiplier = 1.5;

    const average = base * multiplier;
    const low = average * 0.7;
    const high = average * 1.5;

    return {
      reason: 'Calculated budget using base service costs and business size multipliers.',
      evidence: [`${services.length} services requested`, `Company category: ${company.businessCategory}`],
      confidence: 70,
      data: {
        low: Math.round(low),
        average: Math.round(average),
        high: Math.round(high),
        currencyIndependent: true
      }
    };
  }
}

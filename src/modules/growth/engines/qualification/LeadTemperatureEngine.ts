import { QualificationResultDTO, Temperature } from '../../models/LeadQualificationDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';

export class LeadTemperatureEngine {
  evaluate(opportunity?: OpportunityDTO): QualificationResultDTO<Temperature> {
    let temperature: Temperature = 'Cold';

    if (opportunity) {
      const oppScore = opportunity.score.data.opportunityScore;
      if (oppScore >= 90) temperature = 'Very Hot';
      else if (oppScore >= 70) temperature = 'Hot';
      else if (oppScore >= 40) temperature = 'Warm';
    }

    return {
      reason: 'Lead temperature correlates with opportunity scoring thresholds.',
      evidence: [`Opportunity Score: ${opportunity?.score.data.opportunityScore || 0}`],
      confidence: 85,
      data: temperature
    };
  }
}

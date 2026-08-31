import { EngineResultDTO, TimelineEstimateDTO, ServiceRecommendationDTO } from '../../models/OpportunityIntelligenceDTO';

export class TimelineEstimationEngine {
  evaluate(services: ServiceRecommendationDTO[]): EngineResultDTO<TimelineEstimateDTO> {
    let weeks = 0;
    let teamSize = 1;

    for (const service of services) {
      if (service.category === 'Enterprise Software') {
        weeks += 12;
        teamSize = Math.max(teamSize, 4);
      } else if (service.category === 'Web Development') {
        weeks += 4;
        teamSize = Math.max(teamSize, 2);
      } else {
        weeks += 2;
      }
    }

    if (weeks === 0) weeks = 2; // default

    let projectSize: 'Small' | 'Medium' | 'Large' | 'Enterprise' = 'Small';
    if (weeks > 24) projectSize = 'Enterprise';
    else if (weeks > 12) projectSize = 'Large';
    else if (weeks > 4) projectSize = 'Medium';

    return {
      reason: 'Aggregated estimated development time across recommended services.',
      evidence: [`Services matched to standard timeline rules.`],
      confidence: 65,
      data: {
        estimatedWeeks: weeks,
        teamSize,
        projectSize
      }
    };
  }
}

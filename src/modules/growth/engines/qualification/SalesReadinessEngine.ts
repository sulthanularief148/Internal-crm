import { QualificationResultDTO, SalesReadinessDTO } from '../../models/LeadQualificationDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';

export class SalesReadinessEngine {
  evaluate(opportunity?: OpportunityDTO): QualificationResultDTO<SalesReadinessDTO> {
    let readinessScore = 0;
    let readinessLevel: 'Not Ready' | 'Low' | 'Medium' | 'High' | 'Immediate' = 'Not Ready';

    if (opportunity) {
      readinessScore = opportunity.score.data.salesReadiness || 0;
      if (readinessScore > 80) readinessLevel = 'Immediate';
      else if (readinessScore > 60) readinessLevel = 'High';
      else if (readinessScore > 40) readinessLevel = 'Medium';
      else readinessLevel = 'Low';
    }

    return {
      reason: 'Readiness evaluated directly from opportunity data factors.',
      evidence: [`Readiness calculated at ${readinessScore}%`],
      confidence: 80,
      data: { readinessScore, readinessLevel }
    };
  }
}

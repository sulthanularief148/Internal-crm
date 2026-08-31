import { QualificationResultDTO, QualificationLevel, LeadScoreDTO } from '../../models/LeadQualificationDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';

export class QualificationEngine {
  evaluate(opportunity?: OpportunityDTO): QualificationResultDTO<QualificationLevel> {
    let level: QualificationLevel = 'Cold';
    
    if (opportunity) {
      const oppScore = opportunity.score.data.opportunityScore;
      if (oppScore >= 80) level = 'Sales Qualified (SQL)';
      else if (oppScore >= 60) level = 'Qualified';
      else if (oppScore >= 40) level = 'Warm';
    }

    return {
      reason: 'Rule based qualification on opportunity score.',
      evidence: [`Score mapped to ${level}`],
      confidence: 85,
      data: level
    };
  }
}

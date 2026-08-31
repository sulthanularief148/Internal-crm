import { QualificationResultDTO, Urgency } from '../../models/LeadQualificationDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';

export class LeadUrgencyEngine {
  evaluate(opportunity?: OpportunityDTO): QualificationResultDTO<Urgency> {
    let urgency: Urgency = 'Nurture';

    if (opportunity) {
      const priority = opportunity.score.data.priority;
      if (priority === 'High') urgency = 'Today';
      else if (priority === 'Medium') urgency = 'This Week';
      else if (priority === 'Low') urgency = 'This Month';
    }

    return {
      reason: 'Urgency mapped directly to calculated opportunity priority.',
      evidence: [`Priority from opportunity engine is ${opportunity?.score.data.priority || 'Unknown'}`],
      confidence: 90,
      data: urgency
    };
  }
}

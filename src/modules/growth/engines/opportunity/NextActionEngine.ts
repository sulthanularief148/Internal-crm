import { EngineResultDTO, NextActionDTO, OpportunityScoreDTO } from '../../models/OpportunityIntelligenceDTO';

export class NextActionEngine {
  evaluate(score: OpportunityScoreDTO): EngineResultDTO<NextActionDTO> {
    let actionType: NextActionDTO['actionType'] = 'Nurture';
    let priority: 'High' | 'Medium' | 'Low' = 'Low';
    let reason = 'Default action for low score leads.';
    let deadlineDate = new Date();

    if (score.priority === 'High') {
      actionType = 'Call';
      priority = 'High';
      reason = 'High priority opportunity detected. Immediate outreach required.';
      deadlineDate.setDate(deadlineDate.getDate() + 1); // Tomorrow
    } else if (score.priority === 'Medium') {
      actionType = 'Email';
      priority = 'Medium';
      reason = 'Medium priority opportunity. Send introductory email sequence.';
      deadlineDate.setDate(deadlineDate.getDate() + 3); // In 3 days
    } else {
      deadlineDate.setDate(deadlineDate.getDate() + 14); // In 2 weeks
    }

    return {
      reason,
      evidence: [`Opportunity Priority: ${score.priority}`],
      confidence: 90,
      data: {
        actionType,
        priority,
        reason,
        deadline: deadlineDate.toISOString().split('T')[0] // YYYY-MM-DD
      }
    };
  }
}

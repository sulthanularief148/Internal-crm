import { QualificationResultDTO, DecisionDTO, Temperature, Urgency } from '../../models/LeadQualificationDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';

export class DecisionEngine {
  evaluate(temperature: Temperature, urgency: Urgency, opportunity?: OpportunityDTO): QualificationResultDTO<DecisionDTO> {
    let decisionAction: DecisionDTO['decisionAction'] = 'Nurture';
    let priority: 'High' | 'Medium' | 'Low' = 'Low';
    let deadline = '14 Days';
    let reason = 'Low urgency lead requires ongoing nurture.';

    if (temperature === 'Very Hot' || urgency === 'Immediate' || urgency === 'Today') {
      decisionAction = 'Schedule Discovery Call';
      priority = 'High';
      deadline = '1 Day';
      reason = 'High temperature and urgency mandate immediate contact.';
    } else if (temperature === 'Hot') {
      decisionAction = 'Send Capability Statement';
      priority = 'Medium';
      deadline = '3 Days';
      reason = 'Warm lead ready for targeted marketing materials.';
    } else if (opportunity && opportunity.score.data.opportunityScore > 50) {
      decisionAction = 'Send Website Audit';
      priority = 'Medium';
      deadline = '5 Days';
      reason = 'Opportunity exists but low urgency, provide upfront value with audit.';
    }

    return {
      reason: 'Decision matrix executed based on urgency and temperature intersecting.',
      evidence: [`Temperature: ${temperature}, Urgency: ${urgency}`],
      confidence: 85,
      data: { decisionAction, reason, priority, deadline }
    };
  }
}

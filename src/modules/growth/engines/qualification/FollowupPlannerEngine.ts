import { QualificationResultDTO, FollowupPlanDTO, Urgency } from '../../models/LeadQualificationDTO';

export class FollowupPlannerEngine {
  evaluate(urgency: Urgency): QualificationResultDTO<FollowupPlanDTO> {
    let followupDays = 14;
    let actionType = 'Email Sequence';

    if (urgency === 'Immediate' || urgency === 'Today') {
      followupDays = 1;
      actionType = 'Direct Phone Call';
    } else if (urgency === 'This Week') {
      followupDays = 3;
      actionType = 'LinkedIn Outreach + Email';
    } else if (urgency === 'This Month') {
      followupDays = 7;
      actionType = 'Targeted Nurture Campaign';
    }

    return {
      reason: 'Follow-up timeline defined by lead urgency.',
      evidence: [`Urgency is ${urgency}`],
      confidence: 95,
      data: { followupDays, actionType }
    };
  }
}

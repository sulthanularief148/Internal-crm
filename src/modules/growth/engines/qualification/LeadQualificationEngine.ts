import { LeadQualificationDTO, LeadScoreDTO } from '../../models/LeadQualificationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';

import { QualificationEngine } from './QualificationEngine';
import { SalesReadinessEngine } from './SalesReadinessEngine';
import { EngagementStrategyEngine } from './EngagementStrategyEngine';
import { LeadTemperatureEngine } from './LeadTemperatureEngine';
import { LeadUrgencyEngine } from './LeadUrgencyEngine';
import { DecisionEngine } from './DecisionEngine';
import { OwnerAssignmentEngine } from './OwnerAssignmentEngine';
import { FollowupPlannerEngine } from './FollowupPlannerEngine';
import { LeadQualificationRepository } from '../../repositories/LeadQualificationRepository';

export class LeadQualificationEngine {
  private qualification = new QualificationEngine();
  private readiness = new SalesReadinessEngine();
  private strategy = new EngagementStrategyEngine();
  private temperature = new LeadTemperatureEngine();
  private urgency = new LeadUrgencyEngine();
  private decision = new DecisionEngine();
  private assignment = new OwnerAssignmentEngine();
  private followup = new FollowupPlannerEngine();

  constructor(private readonly repository: LeadQualificationRepository) {}

  public async evaluate(company: CompanyIntelligenceDTO, opportunity?: OpportunityDTO): Promise<LeadQualificationDTO> {
    const qualResult = this.qualification.evaluate(opportunity);
    const readResult = this.readiness.evaluate(opportunity);
    const stratResult = this.strategy.evaluate(company);
    const tempResult = this.temperature.evaluate(opportunity);
    const urgResult = this.urgency.evaluate(opportunity);
    const decResult = this.decision.evaluate(tempResult.data, urgResult.data, opportunity);
    const assignResult = this.assignment.evaluate(tempResult.data, company);
    const fupResult = this.followup.evaluate(urgResult.data);

    // Calculate total score based on all factors
    let totalScore = 0;
    if (qualResult.data === 'Sales Qualified (SQL)' || qualResult.data === 'Enterprise') totalScore += 40;
    if (qualResult.data === 'Qualified' || qualResult.data === 'Strategic') totalScore += 25;
    if (tempResult.data === 'Very Hot') totalScore += 30;
    else if (tempResult.data === 'Hot') totalScore += 20;
    if (urgResult.data === 'Immediate' || urgResult.data === 'Today') totalScore += 30;
    
    // Fallback if data is missing
    if (totalScore === 0) totalScore = 10;
    
    const scoreResult = {
      reason: 'Aggregated from qualification, temperature, and urgency.',
      evidence: ['Points from subengines.'],
      confidence: 85,
      data: {
        totalScore,
        temperature: tempResult.data,
        urgency: urgResult.data,
        qualificationLevel: qualResult.data
      } as LeadScoreDTO
    };

    return {
      score: scoreResult,
      readiness: readResult,
      strategy: stratResult,
      decision: decResult,
      assignment: assignResult,
      followup: fupResult
    };
  }

  public async store(companyId: number, dto: LeadQualificationDTO): Promise<void> {
    await this.repository.saveQualification(companyId, dto);
  }
}

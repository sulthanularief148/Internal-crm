import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';
import { OpportunityRepository } from '../../repositories/OpportunityRepository';
import { ServiceRecommendationEngine } from './ServiceRecommendationEngine';
import { BudgetEstimationEngine } from './BudgetEstimationEngine';
import { TimelineEstimationEngine } from './TimelineEstimationEngine';
import { PriorityEngine } from './PriorityEngine';
import { RiskAssessmentEngine } from './RiskAssessmentEngine';
import { ConfidenceEngine } from './ConfidenceEngine';
import { NextActionEngine } from './NextActionEngine';

export class OpportunityEngine {
  private serviceEngine = new ServiceRecommendationEngine();
  private budgetEngine = new BudgetEstimationEngine();
  private timelineEngine = new TimelineEstimationEngine();
  private priorityEngine = new PriorityEngine();
  private riskEngine = new RiskAssessmentEngine();
  private nextActionEngine = new NextActionEngine();
  private confidenceEngine = new ConfidenceEngine();

  constructor(private repo: OpportunityRepository) {}

  generateOpportunity(company: CompanyIntelligenceDTO, website?: WebsiteAssessmentDTO): OpportunityDTO {
    const services = this.serviceEngine.evaluate(company, website);
    const score = this.priorityEngine.evaluate(company, website);
    const budget = this.budgetEngine.evaluate(company, services.data);
    const timeline = this.timelineEngine.evaluate(services.data);
    const risk = this.riskEngine.evaluate(budget.data, company.businessCategory);
    const nextAction = this.nextActionEngine.evaluate(score.data);

    return {
      opportunityName: `${company.industry || 'Unknown'} Expansion Opportunity`,
      stage: 'New',
      score,
      services,
      budget,
      timeline,
      risk,
      nextAction
    };
  }

  async store(companyId: number, dto: OpportunityDTO): Promise<void> {
    try {
      await this.repo.saveOpportunity(companyId, dto);
    } catch (e) {
      console.error('Failed to store Opportunity:', e);
    }
  }
}

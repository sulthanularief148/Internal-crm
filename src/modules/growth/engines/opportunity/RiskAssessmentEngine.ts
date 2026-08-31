import { EngineResultDTO, RiskAssessmentDTO, BudgetEstimateDTO } from '../../models/OpportunityIntelligenceDTO';

export class RiskAssessmentEngine {
  evaluate(budget: BudgetEstimateDTO, companySize: string = 'Unknown'): EngineResultDTO<RiskAssessmentDTO> {
    let salesRisk = 20;
    let projectRisk = 10;
    let budgetRisk = 10;

    if (budget.average > 50000 && companySize !== 'Enterprise') {
      budgetRisk += 30; // High budget for non-enterprise means higher risk
      salesRisk += 20;
    }

    if (companySize === 'Unknown') {
      salesRisk += 10;
      projectRisk += 10;
    }

    const overallRisk = Math.round((salesRisk + projectRisk + budgetRisk) / 3);

    return {
      reason: 'Evaluated risks based on budget magnitude relative to company size.',
      evidence: [`Budget Average: ${budget.average}`, `Company Size: ${companySize}`],
      confidence: 60,
      data: {
        salesRisk,
        projectRisk,
        technicalRisk: 20, // baseline
        decisionDelay: 30, // baseline
        competitionRisk: 40, // baseline
        budgetRisk,
        overallRisk
      }
    };
  }
}

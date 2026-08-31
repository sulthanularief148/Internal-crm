// Opportunity Intelligence DTOs

export interface EngineResultDTO<T> {
  score?: number;
  reason: string;
  evidence: string[];
  confidence: number;
  data: T;
}

export interface ServiceRecommendationDTO {
  serviceId?: number;
  serviceName: string;
  category: string;
  basePrice?: number;
}

export interface BudgetEstimateDTO {
  low: number;
  average: number;
  high: number;
  currencyIndependent: boolean;
}

export interface TimelineEstimateDTO {
  estimatedWeeks: number;
  teamSize: number;
  projectSize: 'Small' | 'Medium' | 'Large' | 'Enterprise';
}

export interface RiskAssessmentDTO {
  salesRisk: number;
  projectRisk: number;
  technicalRisk: number;
  decisionDelay: number;
  competitionRisk: number;
  budgetRisk: number;
  overallRisk: number;
}

export interface NextActionDTO {
  actionType: 'Call' | 'Email' | 'Website Audit' | 'Proposal' | 'Meeting' | 'Follow-up' | 'Nurture' | 'Archive' | 'Manual Review';
  priority: 'High' | 'Medium' | 'Low';
  reason: string;
  deadline: string;
}

export interface OpportunityScoreDTO {
  opportunityScore: number;
  priority: 'High' | 'Medium' | 'Low';
  salesReadiness: number;
}

export interface OpportunityDTO {
  opportunityName: string;
  stage: string;
  score: EngineResultDTO<OpportunityScoreDTO>;
  services: EngineResultDTO<ServiceRecommendationDTO[]>;
  budget: EngineResultDTO<BudgetEstimateDTO>;
  timeline: EngineResultDTO<TimelineEstimateDTO>;
  risk: EngineResultDTO<RiskAssessmentDTO>;
  nextAction: EngineResultDTO<NextActionDTO>;
}

// Future Extension Interfaces (Module 15)

export interface IAiOpportunityEngine {
  analyzeOpportunity(opportunity: OpportunityDTO): Promise<any>;
}

export interface IProposalGenerator {
  generate(opportunity: OpportunityDTO): Promise<string>;
}

export interface IQuotationGenerator {
  generate(opportunity: OpportunityDTO): Promise<string>;
}

export interface IAuditPdfGenerator {
  generate(opportunity: OpportunityDTO): Promise<string>;
}

export interface IExecutiveInsights {
  generateInsights(opportunity: OpportunityDTO): Promise<any>;
}

export interface IMeetingScheduler {
  schedule(opportunity: OpportunityDTO): Promise<any>;
}

export interface ICrmAutoAssignment {
  assignOwner(opportunity: OpportunityDTO): Promise<any>;
}

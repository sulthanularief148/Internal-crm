import { EngineResultDTO } from './OpportunityIntelligenceDTO';

export interface BusinessFindingDTO {
  category: 'Digital Maturity' | 'Operational Efficiency' | 'Customer Experience' | 'Lead Generation' | 'Brand Trust' | 'Sales Readiness' | 'Automation Readiness' | 'Scalability' | 'Risk';
  finding: string;
  impact: string;
}

export interface ExecutiveRoadmapItemDTO {
  phase: 'Immediate' | '30-Day' | '90-Day' | '6-Month' | '12-Month';
  businessGoal: string;
  expectedOutcome: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  complexity: 'High' | 'Medium' | 'Low';
  businessValue: string;
}

export interface BusinessROIDTO {
  potentialRevenueGrowth: string;
  operationalCostSavings: string;
  manualWorkReduction: string;
  customerExperienceImprovement: string;
  automationBenefits: string;
  timeSavings: string;
  riskReduction: string;
  estimatedBenefit: string;
  confidence: number;
  priority: 'High' | 'Medium' | 'Low';
}

export interface ExecutiveAssessmentDTO {
  companyName: string;
  digitalMaturityScore: number;
  businessRiskScore: number;
  operationalEfficiencyScore: number;
  findings: BusinessFindingDTO[];
  opportunities: EngineResultDTO<string[]>;
  roi: EngineResultDTO<BusinessROIDTO>;
  roadmap: EngineResultDTO<ExecutiveRoadmapItemDTO[]>;
  status: 'Draft' | 'Final';
}

// ==========================================
// FUTURE EXTENSION INTERFACES (Sprint 9 Module 12)
// ==========================================
export interface IExecutiveAIAdvisor {
  generateInsights(data: any): Promise<string>;
}
export interface IBusinessBenchmarking {
  compareAgainstIndustry(company: any): Promise<any>;
}
export interface IIndustryComparison {
  fetchIndustryMetrics(industry: string): Promise<any>;
}
export interface IFinancialForecasting {
  projectRevenue(growthRate: number, currentRevenue: number): Promise<number>;
}

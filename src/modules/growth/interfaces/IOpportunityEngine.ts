import { ICompanyIntelligence } from './ICompanyIntelligenceEngine';
import { IWebsiteIntelligenceResult } from './IWebsiteIntelligenceEngine';

export interface IOpportunityResult {
  opportunityScore: number;
  priority: 'High' | 'Medium' | 'Low';
  recommendedServices: string[];
  estimatedBudgetRange: string;
  expectedProjectSize: number;
  confidence: number;
  nextBestAction: string;
}

export interface IOpportunityEngine {
  evaluateOpportunities(companyId: string, intelligence: ICompanyIntelligence, websiteAudit?: IWebsiteIntelligenceResult): Promise<IOpportunityResult>;
}

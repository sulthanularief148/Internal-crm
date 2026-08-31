export interface RecommendationComponentDTO<T> {
  reason: string;
  evidence: string[];
  confidence: number;
  data: T;
}

export interface SolutionPackageDTO {
  packageId?: number;
  packageName: string;
  recommendedServices: string[];
}

export interface DocumentTemplatesDTO {
  proposalTemplate: string;
  quotationTemplate: string;
  capabilityStatement: string;
}

export interface BusinessValueDTO {
  operationalSavings: string[];
  revenueGrowth: string[];
  automationBenefits: string[];
  customerExperienceBenefits: string[];
  scalabilityBenefits: string[];
  riskReduction: string[];
  estimatedRoiMultiplier?: number;
}

export interface IndustryPlaybookDTO {
  industry: string;
  painPoints: string[];
  caseStudies: string[];
}

export interface EngagementModelDTO {
  modelType: 'Retainer' | 'Fixed Price' | 'Time & Materials' | 'Strategic Partnership';
  recommendedTeam: string[];
}

export interface SalesRecommendationDTO {
  solutionPackage: RecommendationComponentDTO<SolutionPackageDTO>;
  documents: RecommendationComponentDTO<DocumentTemplatesDTO>;
  businessValue: RecommendationComponentDTO<BusinessValueDTO>;
  playbook: RecommendationComponentDTO<IndustryPlaybookDTO>;
  engagement: RecommendationComponentDTO<EngagementModelDTO>;
  overallConfidence: number;
}

// ==========================================
// FUTURE EXTENSION POINTS (Interfaces Only)
// ==========================================

export interface IProposalGenerator {
  generateProposal(recommendation: SalesRecommendationDTO): Promise<string>; // Returns document URL/ID
}

export interface IQuotationGenerator {
  generateQuotation(recommendation: SalesRecommendationDTO): Promise<string>;
}

export interface IWebsiteAuditGenerator {
  generateAuditReport(companyId: number): Promise<string>;
}

export interface IExecutiveReportGenerator {
  generateExecutiveSummary(recommendation: SalesRecommendationDTO): Promise<string>;
}

export interface ICapabilityStatementGenerator {
  generateCapabilityStatement(industry: string): Promise<string>;
}

export interface ISowGenerator {
  generateSow(recommendation: SalesRecommendationDTO): Promise<string>;
}

export interface IContractGenerator {
  generateContract(recommendation: SalesRecommendationDTO): Promise<string>;
}

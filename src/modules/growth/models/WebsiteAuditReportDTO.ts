import { EngineResultDTO } from './OpportunityIntelligenceDTO';

export interface BusinessImpactDTO {
  lostLeads: number;
  poorSeoVisibility: string;
  poorUserExperience: string;
  securityRisks: string;
  performanceRisks: string;
  growthOpportunities: string[];
}

export interface AuditRecommendationDTO {
  title: string;
  description: string;
  evidence: string;
  businessImpact: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  estimatedBenefit: string;
  recommendedService: string;
  estimatedTimeline: string;
  estimatedComplexity: 'High' | 'Medium' | 'Low';
  confidence: number;
}

export interface AuditSectionDTO {
  sectionType: string;
  title: string;
  score: number;
  content: string;
  strengths: string[];
  keyIssues: string[];
}

export interface WebsiteAuditReportDTO {
  reportName: string;
  overallScore: number;
  priorityLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  sections: AuditSectionDTO[];
  businessImpact: EngineResultDTO<BusinessImpactDTO>;
  recommendations: EngineResultDTO<AuditRecommendationDTO[]>;
  status: 'Draft' | 'Final' | 'Exported';
}

// ==========================================
// FUTURE EXTENSION INTERFACES (Sprint 8 Module 12)
// ==========================================
export interface IHtmlParser {
  parseDom(url: string): Promise<any>;
}
export interface IScreenshotEngine {
  capture(url: string): Promise<string>;
}
export interface ILighthouseIntegration {
  runAudit(url: string): Promise<any>;
}
export interface IPageSpeedIntegration {
  getMetrics(url: string): Promise<any>;
}
export interface IAccessibilityScanner {
  scanA11y(url: string): Promise<any>;
}
export interface ISecurityScanner {
  scanHeaders(url: string): Promise<any>;
}
export interface IVisualComparisonEngine {
  compare(original: string, updated: string): Promise<number>;
}
export interface IAISummaryGenerator {
  generateExecutiveSummary(data: any): Promise<string>;
}

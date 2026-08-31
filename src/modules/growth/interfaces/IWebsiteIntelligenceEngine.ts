export interface IAuditScore {
  score: number;
  findings: string[];
  recommendations: string[];
}

export interface IWebsiteIntelligenceResult {
  seo: IAuditScore;
  performance: IAuditScore;
  accessibility: IAuditScore;
  security: IAuditScore;
  ux: IAuditScore;
  technical: IAuditScore;
  overallScore: number;
}

export interface IWebsiteIntelligenceEngine {
  auditDomain(domain: string): Promise<IWebsiteIntelligenceResult>;
}

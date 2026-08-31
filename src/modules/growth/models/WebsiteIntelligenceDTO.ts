// DTOs for Website Intelligence

export interface Finding {
  type: 'Success' | 'Warning' | 'Error' | 'Info';
  message: string;
}

export interface AssessmentResultDTO {
  score: number;
  confidence: number;
  findings: Finding[];
  warnings: string[];
  recommendations: string[];
  strengths?: string[];
  weaknesses?: string[];
}

export interface WebsiteAssessmentDTO {
  seo: AssessmentResultDTO;
  performance: AssessmentResultDTO;
  accessibility: AssessmentResultDTO;
  security: AssessmentResultDTO;
  businessUX: AssessmentResultDTO;
  technical: AssessmentResultDTO;
  overallScore: number;
  priority: 'High' | 'Medium' | 'Low';
  overallConfidence: number;
}

// Engine Interfaces

export interface IWebsiteAssessmentEngine {
  evaluate(websiteUrl: string, rawData: any): Promise<AssessmentResultDTO>;
}

export interface IRecommendationEngine {
  generateRecommendations(assessment: AssessmentResultDTO): string[];
}

// Future Extension Interfaces (Module 12)

export interface IHtmlParser {
  parse(url: string): Promise<any>;
}

export interface ILighthouseScanner {
  scan(url: string): Promise<any>;
}

export interface IPageSpeedScanner {
  scan(url: string): Promise<any>;
}

export interface ISchemaValidator {
  validate(html: string): Promise<any>;
}

export interface IAccessibilityScanner {
  scan(url: string): Promise<any>;
}

export interface ISecurityScanner {
  scan(url: string): Promise<any>;
}

export interface ITechnologyDetector {
  detect(url: string): Promise<any>;
}

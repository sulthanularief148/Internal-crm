export interface TechnologyIntelligenceDTO {
  cms?: TechnologyItemDTO[];
  frontend?: TechnologyItemDTO[];
  backend?: TechnologyItemDTO[];
  analytics?: TechnologyItemDTO[];
  cdn?: TechnologyItemDTO[];
  payment?: TechnologyItemDTO[];
  hosting?: TechnologyItemDTO[];
  securityHeaders?: SecurityHeaderDTO[];
  frameworks?: TechnologyItemDTO[];
  
  overallConfidenceScore: number;
  lastDetectedAt: Date;
}

export interface TechnologyItemDTO {
  name: string;
  version?: string;
  confidence: number;
}

export interface SecurityHeaderDTO {
  headerName: string;
  value: string;
  isPresent: boolean;
}

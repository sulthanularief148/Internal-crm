export interface IBusinessProfile {
  companyName: string;
  foundingYear?: number;
  employeeCount?: string;
  revenueRange?: string;
}

export interface IDigitalPresence {
  hasWebsite: boolean;
  socialLinks: Record<string, string>;
  domainAuthority?: number;
}

export interface ITechStack {
  detectedTechnologies: string[];
  cms?: string;
  analytics?: string;
}

export interface ICompanyIntelligence {
  profile: IBusinessProfile;
  digital: IDigitalPresence;
  techStack: ITechStack;
}

export interface ICompanyIntelligenceEngine {
  analyzeCompany(companyId: string, domain: string): Promise<ICompanyIntelligence>;
}

export interface CompanyIntelligenceDTO {
  businessType?: string;
  industry?: string;
  subIndustry?: string;
  companySize?: string;
  estimatedDigitalMaturity?: string;
  businessCategory?: string;
  potentialServices?: string[];
  priority?: 'High' | 'Medium' | 'Low';
  confidence?: number;
  riskLevel?: 'High' | 'Medium' | 'Low';
  notes?: string;
}

export interface DigitalPresenceStatus {
  website: 'Present' | 'Missing' | 'Unknown';
  professionalEmail: 'Present' | 'Missing' | 'Unknown';
  socialLinks: 'Present' | 'Missing' | 'Unknown';
  googleBusinessUrl: 'Present' | 'Missing' | 'Unknown';
  linkedinUrl: 'Present' | 'Missing' | 'Unknown';
}

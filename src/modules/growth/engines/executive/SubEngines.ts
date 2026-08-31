import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';

export class DigitalMaturityEngine {
  evaluate(company: CompanyIntelligenceDTO, assessment: WebsiteAssessmentDTO): number {
    let score = 50; // Baseline
    
    if (assessment.technical.score > 80) score += 20;
    if (assessment.seo.score > 70) score += 10;
    if (assessment.performance.score > 75) score += 10;
    if (company.estimatedDigitalMaturity === 'Advanced') score += 10;
    
    return Math.min(100, score);
  }
}

export class BusinessRiskEngine {
  evaluate(assessment: WebsiteAssessmentDTO): number {
    let risk = 100 - assessment.security.score; // Higher risk if security is low
    if (assessment.performance.score < 50) risk += 10;
    return Math.min(100, Math.max(0, risk));
  }
}

export class OperationalEfficiencyEngine {
  evaluate(company: CompanyIntelligenceDTO): number {
    return company.companySize === '1000+' ? 70 : 50; // Stub logic based on company size
  }
}

export class CustomerExperienceEngine {
  evaluate(assessment: WebsiteAssessmentDTO): number {
    return assessment.businessUX.score;
  }
}

import { BusinessImpactDTO } from '../../models/WebsiteAuditReportDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class BusinessImpactEngine {
  calculate(assessment: WebsiteAssessmentDTO, company: CompanyIntelligenceDTO): BusinessImpactDTO {
    const isEnterprise = company.companySize === '1000+' || company.companySize === '501-1000';
    
    // Convert scores to impact statements
    const seoPenalty = 100 - assessment.seo.score;
    const leadsLostEstimate = isEnterprise ? seoPenalty * 10 : seoPenalty * 2;

    const uxImpact = assessment.businessUX.score < 70 
      ? 'High friction in user journeys likely causing significant drop-off before conversion.' 
      : 'User experience is acceptable but could be optimized for higher conversion rates.';

    const secImpact = assessment.security.score < 60 
      ? 'Critical vulnerabilities present. Data breach risk is elevated.' 
      : 'Standard security measures in place. Minor improvements recommended.';

    const perfImpact = assessment.performance.score < 50 
      ? 'Slow page loads are severely impacting search rankings and user retention.' 
      : 'Performance is within acceptable limits but can be tuned.';

    return {
      lostLeads: leadsLostEstimate,
      poorSeoVisibility: `Visibility is reduced by approximately ${seoPenalty}%.`,
      poorUserExperience: uxImpact,
      securityRisks: secImpact,
      performanceRisks: perfImpact,
      growthOpportunities: [
        'Migrate to a modern headless architecture for speed.',
        'Implement conversion rate optimization (CRO) methodologies.',
        'Adopt enterprise-grade compliance and security protocols.'
      ]
    };
  }
}

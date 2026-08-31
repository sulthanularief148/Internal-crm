import { WebsiteAuditReportDTO, AuditSectionDTO } from '../../models/WebsiteAuditReportDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';
import { SalesRecommendationDTO } from '../../models/SalesRecommendationDTO';
import { BusinessImpactEngine } from './BusinessImpactEngine';
import { AuditRecommendationEngine } from './AuditRecommendationEngine';

export class WebsiteAuditReportEngine {
  private businessImpactEngine: BusinessImpactEngine;
  private auditRecommendationEngine: AuditRecommendationEngine;

  constructor() {
    this.businessImpactEngine = new BusinessImpactEngine();
    this.auditRecommendationEngine = new AuditRecommendationEngine();
  }

  generate(
    assessment: WebsiteAssessmentDTO,
    company: CompanyIntelligenceDTO,
    opportunity?: OpportunityDTO,
    recommendation?: SalesRecommendationDTO
  ): WebsiteAuditReportDTO {

    const name = company.businessType || 'Company';
    const sections: AuditSectionDTO[] = [
      {
        sectionType: 'Executive Summary',
        title: 'Executive Summary',
        score: assessment.overallScore,
        content: `Audit generated for ${name}. Overall health is ${assessment.overallScore}/100.`,
        strengths: ['Modern tech stack detected', 'Good baseline performance'],
        keyIssues: assessment.overallScore < 70 ? ['Requires immediate attention to core vitals', 'SEO gaps detected'] : []
      },
      this.mapAssessmentToSection('SEO', assessment.seo),
      this.mapAssessmentToSection('Performance', assessment.performance),
      this.mapAssessmentToSection('Accessibility', assessment.accessibility),
      this.mapAssessmentToSection('Security', assessment.security),
      this.mapAssessmentToSection('Business UX', assessment.businessUX),
      this.mapAssessmentToSection('Technical', assessment.technical)
    ];

    const businessImpact = this.businessImpactEngine.calculate(assessment, company);
    const recommendations = this.auditRecommendationEngine.generate(assessment);

    return {
      reportName: `Comprehensive Website Audit - ${name}`,
      overallScore: assessment.overallScore,
      priorityLevel: assessment.priority,
      sections,
      businessImpact: {
        reason: 'Calculated via rule-based metrics',
        evidence: [],
        confidence: 90,
        data: businessImpact
      },
      recommendations: {
        reason: 'Generated from performance and security thresholds',
        evidence: [],
        confidence: 85,
        data: recommendations
      },
      status: 'Draft'
    };
  }

  private mapAssessmentToSection(title: string, data: any): AuditSectionDTO {
    return {
      sectionType: title,
      title: `${title} Assessment`,
      score: data.score,
      content: data.summary,
      strengths: data.strengths || [],
      keyIssues: data.weaknesses || []
    };
  }
}

import { RecommendationComponentDTO, SolutionPackageDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';

export class SolutionPackageEngine {
  evaluate(company: CompanyIntelligenceDTO, opportunity?: OpportunityDTO): RecommendationComponentDTO<SolutionPackageDTO> {
    let packageName = 'Standard Growth Package';
    let recommendedServices = ['Web Development', 'Basic SEO'];
    let confidence = 70;
    const evidence: string[] = [];

    // Fallbacks to configurable packages
    if (company.businessCategory === 'Enterprise' || company.companySize === '1000+') {
      packageName = 'Digital Transformation Package';
      recommendedServices = ['Custom ERP', 'Enterprise Cloud Hosting', 'Data Architecture'];
      confidence = 90;
      evidence.push('Enterprise segment detected.');
    } else if (company.businessCategory === 'Startup') {
      packageName = 'Startup Launch Package';
      recommendedServices = ['MVP Development', 'Branding', 'Go-To-Market Strategy'];
      confidence = 85;
      evidence.push('Startup profile detected.');
    } else if (company.estimatedDigitalMaturity === 'Lagging') {
      packageName = 'SEO & Web Modernization Package';
      recommendedServices = ['Website Redesign', 'Technical SEO', 'Performance Optimization'];
      confidence = 80;
      evidence.push('Digital maturity is lagging, requires modernization.');
    }

    if (company.industry === 'Healthcare') {
      packageName = 'Healthcare Compliance Package';
      recommendedServices.push('HIPAA Compliance Audit');
      evidence.push('Industry specific compliance added.');
    }

    return {
      reason: 'Mapped using business category and digital maturity indicators.',
      evidence,
      confidence,
      data: { packageName, recommendedServices }
    };
  }
}

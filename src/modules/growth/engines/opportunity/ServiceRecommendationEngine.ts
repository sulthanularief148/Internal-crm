import { EngineResultDTO, ServiceRecommendationDTO } from '../../models/OpportunityIntelligenceDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';

export class ServiceRecommendationEngine {
  evaluate(company: CompanyIntelligenceDTO, website?: WebsiteAssessmentDTO): EngineResultDTO<ServiceRecommendationDTO[]> {
    const services: ServiceRecommendationDTO[] = [];
    const evidence: string[] = [];

    // Rule-based logic (mocked dynamic rules for architecture)
    if (!website) {
      services.push({ serviceName: 'Corporate Website', category: 'Web Development' });
      evidence.push('No website intelligence found.');
    } else if (website.overallScore < 40) {
      services.push({ serviceName: 'Website Redesign', category: 'Web Development' });
      evidence.push(`Website score is critically low (${website.overallScore}/100).`);
    }

    if (website && website.seo.score < 50) {
      services.push({ serviceName: 'SEO Package', category: 'Marketing' });
      evidence.push('SEO score is below 50.');
    }

    if (company.industry === 'Manufacturing') {
      services.push({ serviceName: 'ERP', category: 'Enterprise Software' });
      services.push({ serviceName: 'Inventory Management', category: 'Enterprise Software' });
      evidence.push('Industry matches Manufacturing rules.');
    }

    if (company.industry === 'Healthcare') {
      services.push({ serviceName: 'Hospital Management System', category: 'Enterprise Software' });
      services.push({ serviceName: 'Patient Portal', category: 'Web Development' });
      evidence.push('Industry matches Healthcare rules.');
    }

    if (company.industry === 'Logistics' || company.industry === 'Transport') {
      services.push({ serviceName: 'Fleet Management System', category: 'Enterprise Software' });
      evidence.push('Industry matches Logistics rules.');
    }

    if (company.industry === 'Restaurant' || company.industry === 'Food') {
      services.push({ serviceName: 'Restaurant POS', category: 'Retail Software' });
      services.push({ serviceName: 'QR Menu System', category: 'Retail Software' });
      evidence.push('Industry matches Restaurant rules.');
    }

    return {
      reason: `Generated ${services.length} recommendations based on industry and digital presence.`,
      evidence,
      confidence: 85,
      data: services
    };
  }
}

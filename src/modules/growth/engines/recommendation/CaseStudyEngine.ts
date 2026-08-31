import { RecommendationComponentDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class CaseStudyEngine {
  evaluate(company: CompanyIntelligenceDTO): RecommendationComponentDTO<{ caseStudies: string[] }> {
    let caseStudies = ['CS_WebFarm_Standard_Growth_Story'];

    if (company.industry === 'Healthcare') {
      caseStudies = ['CS_HealthTech_Modernization', 'CS_Hospital_ERP_Rollout'];
    } else if (company.businessCategory === 'Enterprise') {
      caseStudies = ['CS_Global_Logistics_Digital_Transformation', 'CS_Fortune500_Cloud_Migration'];
    } else if (company.industry === 'Retail') {
      caseStudies = ['CS_Retail_Ecommerce_Scaling', 'CS_POS_Integration_Success'];
    }

    return {
      reason: 'Case studies fetched matching specific industry profiles.',
      evidence: [`Industry: ${company.industry || 'Unknown'}`],
      confidence: 85,
      data: { caseStudies }
    };
  }
}

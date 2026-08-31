import { RecommendationComponentDTO, DocumentTemplatesDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class CapabilityStatementEngine {
  evaluate(company: CompanyIntelligenceDTO): RecommendationComponentDTO<Pick<DocumentTemplatesDTO, 'capabilityStatement'>> {
    let capabilityStatement = 'WebFarm_General_Capabilities_v3';

    if (company.industry === 'Healthcare') capabilityStatement = 'WebFarm_Healthcare_Capabilities_v1';
    if (company.industry === 'Finance') capabilityStatement = 'WebFarm_Fintech_Capabilities_v2';
    if (company.businessCategory === 'Enterprise') capabilityStatement = 'WebFarm_Enterprise_Scale_Capabilities_v1';

    return {
      reason: 'Mapped using exact industry and scale constraints.',
      evidence: [],
      confidence: 100,
      data: { capabilityStatement }
    };
  }
}

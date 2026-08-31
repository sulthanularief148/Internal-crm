import { RecommendationComponentDTO, DocumentTemplatesDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';

export class ProposalTemplateEngine {
  evaluate(company: CompanyIntelligenceDTO): RecommendationComponentDTO<Pick<DocumentTemplatesDTO, 'proposalTemplate' | 'quotationTemplate'>> {
    let proposalTemplate = 'Standard_WebFarm_Proposal_v2';
    let quotationTemplate = 'Standard_Quote_v1';
    const evidence: string[] = [];

    if (company.businessCategory === 'Enterprise' || company.companySize === '1000+') {
      proposalTemplate = 'Enterprise_Strategic_Proposal_v1';
      quotationTemplate = 'Enterprise_MultiYear_Quote_v1';
      evidence.push('Enterprise scale requires strategic multi-year templates.');
    } else if (company.industry === 'Healthcare') {
      proposalTemplate = 'Healthcare_Compliant_Proposal_v1';
      evidence.push('Industry requires healthcare specific legal clauses.');
    } else if (company.businessCategory === 'Startup') {
      proposalTemplate = 'Agile_Startup_Proposal_v1';
      evidence.push('Startup template favors speed and MVP scoping.');
    }

    return {
      reason: 'Proposal and Quote templates selected based on industry and size risk.',
      evidence,
      confidence: 90,
      data: { proposalTemplate, quotationTemplate }
    };
  }
}

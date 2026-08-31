import { SalesRecommendationDTO } from '../../models/SalesRecommendationDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';
import { LeadQualificationDTO } from '../../models/LeadQualificationDTO';

import { SolutionPackageEngine } from './SolutionPackageEngine';
import { ProposalTemplateEngine } from './ProposalTemplateEngine';
import { CapabilityStatementEngine } from './CapabilityStatementEngine';
import { CaseStudyEngine } from './CaseStudyEngine';
import { EngagementModelEngine } from './EngagementModelEngine';
import { ValuePropositionEngine } from './ValuePropositionEngine';
import { PainPointEngine } from './PainPointEngine';
import { BusinessOutcomeEngine } from './BusinessOutcomeEngine';
import { SalesRecommendationRepository } from '../../repositories/SalesRecommendationRepository';

export class ProposalRecommendationEngine {
  private packageEngine = new SolutionPackageEngine();
  private templateEngine = new ProposalTemplateEngine();
  private capabilityEngine = new CapabilityStatementEngine();
  private caseStudyEngine = new CaseStudyEngine();
  private engagementEngine = new EngagementModelEngine();
  private valueEngine = new ValuePropositionEngine();
  private painPointEngine = new PainPointEngine();
  private outcomeEngine = new BusinessOutcomeEngine();

  constructor(private readonly repository: SalesRecommendationRepository) {}

  public async evaluate(
    company: CompanyIntelligenceDTO,
    opportunity?: OpportunityDTO,
    qualification?: LeadQualificationDTO
  ): Promise<SalesRecommendationDTO> {
    
    const packageResult = this.packageEngine.evaluate(company, opportunity);
    const templateResult = this.templateEngine.evaluate(company);
    const capResult = this.capabilityEngine.evaluate(company);
    const caseResult = this.caseStudyEngine.evaluate(company);
    const engagementResult = this.engagementEngine.evaluate(company);
    const valResult = this.valueEngine.evaluate(company);
    const painResult = this.painPointEngine.evaluate(company);
    const outcomeResult = this.outcomeEngine.evaluate(opportunity);

    const documents = {
      reason: templateResult.reason + ' ' + capResult.reason,
      evidence: [...templateResult.evidence, ...capResult.evidence],
      confidence: Math.min(templateResult.confidence, capResult.confidence),
      data: {
        proposalTemplate: templateResult.data.proposalTemplate,
        quotationTemplate: templateResult.data.quotationTemplate,
        capabilityStatement: capResult.data.capabilityStatement
      }
    };

    const businessValue = {
      reason: valResult.reason + ' ' + outcomeResult.reason,
      evidence: [...valResult.evidence, ...outcomeResult.evidence],
      confidence: Math.min(valResult.confidence, outcomeResult.confidence),
      data: {
        valuePropositions: valResult.data.valuePropositions,
        painPoints: painResult.data.painPoints,
        ...outcomeResult.data
      }
    };

    const playbook = {
      reason: painResult.reason + ' ' + caseResult.reason,
      evidence: [...painResult.evidence, ...caseResult.evidence],
      confidence: Math.min(painResult.confidence, caseResult.confidence),
      data: {
        industry: company.industry || 'General',
        painPoints: painResult.data.painPoints,
        caseStudies: caseResult.data.caseStudies
      }
    };

    // Calculate an overall confidence based on the sub engine confidences
    const overallConfidence = Math.round(
      (packageResult.confidence + documents.confidence + businessValue.confidence + playbook.confidence + engagementResult.confidence) / 5
    );

    return {
      solutionPackage: packageResult,
      documents,
      businessValue,
      playbook,
      engagement: engagementResult,
      overallConfidence
    };
  }

  public async store(companyId: number, dto: SalesRecommendationDTO): Promise<void> {
    await this.repository.saveRecommendation(companyId, dto);
  }
}

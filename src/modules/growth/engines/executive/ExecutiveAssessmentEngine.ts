import { ExecutiveAssessmentDTO, BusinessFindingDTO } from '../../models/ExecutiveAssessmentDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';
import { OpportunityDTO } from '../../models/OpportunityIntelligenceDTO';
import { ROIEngine } from './ROIEngine';
import { PriorityRoadmapEngine } from './PriorityRoadmapEngine';
import { DigitalMaturityEngine, BusinessRiskEngine, OperationalEfficiencyEngine, CustomerExperienceEngine } from './SubEngines';

export class ExecutiveAssessmentEngine {
  private roiEngine = new ROIEngine();
  private roadmapEngine = new PriorityRoadmapEngine();
  private digitalMaturityEngine = new DigitalMaturityEngine();
  private riskEngine = new BusinessRiskEngine();
  private efficiencyEngine = new OperationalEfficiencyEngine();
  private cxEngine = new CustomerExperienceEngine();

  generate(
    company: CompanyIntelligenceDTO,
    websiteAssessment: WebsiteAssessmentDTO,
    opportunity?: OpportunityDTO
  ): ExecutiveAssessmentDTO {

    const digitalMaturityScore = this.digitalMaturityEngine.evaluate(company, websiteAssessment);
    const businessRiskScore = this.riskEngine.evaluate(websiteAssessment);
    const operationalEfficiencyScore = this.efficiencyEngine.evaluate(company);
    
    const findings: BusinessFindingDTO[] = [
      {
        category: 'Digital Maturity',
        finding: `Current digital maturity is estimated at ${digitalMaturityScore}/100.`,
        impact: 'Determines readiness for advanced automation.'
      },
      {
        category: 'Risk',
        finding: `Business risk exposure is scored at ${businessRiskScore}/100.`,
        impact: 'Highlights vulnerabilities in security and performance.'
      }
    ];

    const roi = this.roiEngine.calculate(company);
    const roadmap = this.roadmapEngine.generate(company);

    return {
      companyName: company.businessType || 'Company',
      digitalMaturityScore,
      businessRiskScore,
      operationalEfficiencyScore,
      findings,
      opportunities: {
        reason: 'Rule-based evaluation',
        evidence: [],
        confidence: 85,
        data: ['Market Expansion', 'Process Automation', 'Digital Modernization']
      },
      roi: {
        reason: 'Calculated via company size and industry metrics',
        evidence: [],
        confidence: 80,
        data: roi
      },
      roadmap: {
        reason: 'Standard phased digital transformation roadmap',
        evidence: [],
        confidence: 90,
        data: roadmap
      },
      status: 'Draft'
    };
  }
}

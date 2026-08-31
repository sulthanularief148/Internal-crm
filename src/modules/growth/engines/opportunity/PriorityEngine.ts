import { EngineResultDTO, OpportunityScoreDTO } from '../../models/OpportunityIntelligenceDTO';
import { CompanyIntelligenceDTO } from '../../models/CompanyIntelligenceDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';

export class PriorityEngine {
  evaluate(company: CompanyIntelligenceDTO, website?: WebsiteAssessmentDTO): EngineResultDTO<OpportunityScoreDTO> {
    let score = Number(company.estimatedDigitalMaturity) || 50;

    // The lower the website score, the higher the opportunity for us to sell Web/SEO services
    if (website && website.overallScore < 50) {
      score += 20; 
    } else if (!website) {
      score += 30; // No website is a massive opportunity
    }

    // High value industries
    if (['Finance', 'Healthcare', 'Manufacturing', 'Logistics'].includes(company.industry || '')) {
      score += 20;
    }

    let priority: 'High' | 'Medium' | 'Low' = 'Low';
    if (score >= 80) priority = 'High';
    else if (score >= 50) priority = 'Medium';

    const salesReadiness = Math.min(100, score); // Simplified metric

    return {
      reason: 'Priority derived from digital maturity gap and industry value.',
      evidence: [`Industry: ${company.industry}`, `Website Presence: ${website ? 'Yes' : 'No'}`],
      confidence: 80,
      data: {
        opportunityScore: Math.min(100, score),
        priority,
        salesReadiness
      }
    };
  }
}

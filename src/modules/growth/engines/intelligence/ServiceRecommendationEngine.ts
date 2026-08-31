import { CompanyIntelligenceRepository } from '../../repositories/CompanyIntelligenceRepository';

export class ServiceRecommendationEngine {
  constructor(private repo: CompanyIntelligenceRepository) {}

  async recommend(data: any, industry: string, digitalPresence: any): Promise<string[]> {
    const recommendations = new Set<string>();

    if (digitalPresence.website === 'Missing') {
      recommendations.add('Corporate Website');
    } else {
      recommendations.add('Website Redesign');
      recommendations.add('SEO');
    }

    if (digitalPresence.professionalEmail === 'Missing') {
      recommendations.add('Branding');
    }

    const industryLower = industry.toLowerCase();
    if (industryLower.includes('retail') || industryLower.includes('ecommerce')) {
      recommendations.add('Inventory System');
      recommendations.add('Digital Marketing');
    }
    if (industryLower.includes('logistics') || industryLower.includes('transport')) {
      recommendations.add('Fleet Management');
    }
    if (industryLower.includes('tech') || industryLower.includes('software')) {
      recommendations.add('AI Automation');
    }

    recommendations.add('CRM');

    let rules = [];
    try {
      rules = await this.repo.getBusinessRules('ServiceRecommendation');
    } catch (e) {}

    for (const rule of rules) {
       const rv = typeof rule.rule_value === 'string' ? JSON.parse(rule.rule_value) : rule.rule_value;
       if (rv.condition === 'MissingWebsite' && digitalPresence.website === 'Missing') {
         recommendations.add(rv.service);
       }
       if (rv.condition === 'IndustryMatch' && industryLower.includes(rv.industryMatch.toLowerCase())) {
         recommendations.add(rv.service);
       }
    }

    return Array.from(recommendations);
  }
}

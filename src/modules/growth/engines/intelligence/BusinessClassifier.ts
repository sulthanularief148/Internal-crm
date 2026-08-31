import { CompanyIntelligenceRepository } from '../../repositories/CompanyIntelligenceRepository';

export class BusinessClassifier {
  constructor(private repo: CompanyIntelligenceRepository) {}

  async classify(rawData: any, normalizedData: any): Promise<{ businessCategory: string, industry: string, region: string }> {
    let rules = [];
    try {
      rules = await this.repo.getBusinessRules('Classification');
    } catch (e) {}

    const data = normalizedData || rawData || {};
    
    let businessCategory = 'General';
    let industry = data.industry || 'Unknown';
    let region = 'Global';

    if (data.website && (data.website.includes('.edu') || data.website.includes('.ac.'))) {
      businessCategory = 'Education';
    } else if (data.email && data.email.includes('gov')) {
      businessCategory = 'Government';
    } else if (data.companyName && data.companyName.toLowerCase().includes('tech')) {
      businessCategory = 'Technology';
    }

    if (data.phone && data.phone.startsWith('+1')) {
      region = 'North America';
    } else if (data.phone && (data.phone.startsWith('+44') || data.phone.startsWith('+49'))) {
      region = 'Europe';
    }

    for (const rule of rules) {
       const rv = typeof rule.rule_value === 'string' ? JSON.parse(rule.rule_value) : rule.rule_value;
       if (rv.field && data[rv.field] && String(data[rv.field]).toLowerCase().includes(rv.contains.toLowerCase())) {
          if (rule.rule_key === 'businessCategory') businessCategory = rv.result;
          if (rule.rule_key === 'industry') industry = rv.result;
          if (rule.rule_key === 'region') region = rv.result;
       }
    }

    return { businessCategory, industry, region };
  }
}

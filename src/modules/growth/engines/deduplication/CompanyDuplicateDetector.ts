import { CompanyRepository } from '../../repositories/CompanyRepository';

export interface ICompanyDuplicateResult {
  isDuplicate: boolean;
  duplicateType?: 'ExactDomain' | 'ExactName';
  existingEntityId?: number;
}

export class CompanyDuplicateDetector {
  private companyRepo = new CompanyRepository();

  async detect(domain?: string, name?: string): Promise<ICompanyDuplicateResult> {
    if (domain) {
      const existing = await this.companyRepo.findByDomain(domain);
      if (existing) {
        return { isDuplicate: true, duplicateType: 'ExactDomain', existingEntityId: existing.id };
      }
    }
    
    // Future: implement exact name match if domain is not provided but name is unique enough
    
    return { isDuplicate: false };
  }
}

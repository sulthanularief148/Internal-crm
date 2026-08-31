import { LeadRepository } from '../../repositories/LeadRepository';

export interface ILeadDuplicateResult {
  isDuplicate: boolean;
  duplicateType?: 'ActiveLeadExists';
  existingEntityId?: number;
}

export class LeadDuplicateDetector {
  private leadRepo = new LeadRepository();

  async detect(companyId: number): Promise<ILeadDuplicateResult> {
    const existing = await this.leadRepo.findByCompanyId(companyId);
    if (existing) {
      return { isDuplicate: true, duplicateType: 'ActiveLeadExists', existingEntityId: existing.id };
    }
    
    return { isDuplicate: false };
  }
}

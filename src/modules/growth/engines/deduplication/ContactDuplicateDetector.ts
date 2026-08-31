import { ContactRepository } from '../../repositories/ContactRepository';

export interface IContactDuplicateResult {
  isDuplicate: boolean;
  duplicateType?: 'ExactEmail';
  existingEntityId?: number;
}

export class ContactDuplicateDetector {
  private contactRepo = new ContactRepository();

  async detect(email?: string): Promise<IContactDuplicateResult> {
    if (email) {
      const existing = await this.contactRepo.findByEmail(email);
      if (existing) {
        return { isDuplicate: true, duplicateType: 'ExactEmail', existingEntityId: existing.id };
      }
    }
    
    return { isDuplicate: false };
  }
}

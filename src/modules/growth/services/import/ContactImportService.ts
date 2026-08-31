import { ContactRepository } from '../../repositories/ContactRepository';

export class ContactImportService {
  private repo = new ContactRepository();

  async importContact(data: any): Promise<number> {
    return this.repo.create(data);
  }
}

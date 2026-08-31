import { LeadRepository } from '../../repositories/LeadRepository';

export class LeadImportService {
  private repo = new LeadRepository();

  async importLead(data: any): Promise<number> {
    return this.repo.create(data);
  }
}

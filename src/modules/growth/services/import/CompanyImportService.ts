import { CompanyRepository } from '../../repositories/CompanyRepository';

export class CompanyImportService {
  private repo = new CompanyRepository();

  async importCompany(data: any): Promise<number> {
    // Basic service logic
    return this.repo.create(data);
  }
}

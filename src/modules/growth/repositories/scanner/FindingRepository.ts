import { FindingDTO } from '../../models/scanner/FindingDTO';

export class FindingRepository {
  public async saveMany(findings: FindingDTO[]): Promise<void> {}
}

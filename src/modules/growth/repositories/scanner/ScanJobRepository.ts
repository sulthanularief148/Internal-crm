import { ScanJobDTO } from '../../models/scanner/ScanJobDTO';

export class ScanJobRepository {
  public async findById(id: number): Promise<ScanJobDTO | null> {
    return null;
  }
  public async save(job: ScanJobDTO): Promise<void> {}
}

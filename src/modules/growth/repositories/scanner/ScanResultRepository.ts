import { ScanResultDTO } from '../../models/scanner/ScanResultDTO';

export class ScanResultRepository {
  public async findById(id: number): Promise<ScanResultDTO | null> {
    return null;
  }
  public async save(result: ScanResultDTO): Promise<void> {}
}

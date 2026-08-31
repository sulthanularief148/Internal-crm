import { WebsiteScanContext } from './WebsiteScanContext';
import { FindingDTO } from './FindingDTO';

export interface IBrowserScanner {
  renderAndScan(url: string): Promise<FindingDTO[]>;
}

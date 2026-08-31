import { WebsiteScanContext } from './WebsiteScanContext';
import { FindingDTO } from './FindingDTO';

export interface IPerformanceProvider {
  measurePerformance(url: string): Promise<FindingDTO[]>;
}

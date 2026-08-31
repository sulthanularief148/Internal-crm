import { WebsiteScanContext } from './WebsiteScanContext';
import { FindingDTO } from './FindingDTO';

export interface ISecurityScanner {
  scanSecurity(url: string, headers: Record<string, string>): Promise<FindingDTO[]>;
}

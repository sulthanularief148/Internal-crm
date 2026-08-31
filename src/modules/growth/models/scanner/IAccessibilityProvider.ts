import { WebsiteScanContext } from './WebsiteScanContext';
import { FindingDTO } from './FindingDTO';

export interface IAccessibilityProvider {
  checkAccessibility(html: string): Promise<FindingDTO[]>;
}

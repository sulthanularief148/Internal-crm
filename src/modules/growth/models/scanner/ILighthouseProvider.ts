import { WebsiteScanContext } from './WebsiteScanContext';
import { FindingDTO } from './FindingDTO';

export interface ILighthouseProvider {
  runLighthouse(url: string): Promise<FindingDTO[]>;
}

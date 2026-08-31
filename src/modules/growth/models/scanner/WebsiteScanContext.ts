import { FindingDTO } from './FindingDTO';

export interface WebsiteScanContext {
  jobId: string;
  url: string;
  rawHtml: string;
  headers: Record<string, string>;
  responseCode: number;
  metadata: any;
  technologies: any[];
  findings: FindingDTO[];
  scores: {
    overall: number;
    seo: number;
    accessibility: number;
    security: number;
    performance: number;
    content: number;
    technical: number;
    business: number;
  };
  statistics: any;
  assets: any[];
}

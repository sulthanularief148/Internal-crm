import { IProvider } from '../IProvider';

export interface IWebsiteMetadataProvider extends IProvider {
  extractMetadata(domain: string): Promise<{
    title: string;
    description: string;
    keywords: string[];
    language: string;
    foundedYear?: number;
    employeeCountRange?: string;
  }>;
}

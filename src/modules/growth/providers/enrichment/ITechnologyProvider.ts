import { IProvider } from '../IProvider';

export interface ITechnologyProvider extends IProvider {
  detectTechnologies(domain: string): Promise<Array<{
    category: string; // e.g., 'CMS', 'Frontend', 'Analytics'
    technologyName: string;
    version?: string;
  }>>;
}

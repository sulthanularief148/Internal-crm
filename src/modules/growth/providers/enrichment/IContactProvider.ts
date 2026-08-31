import { IProvider } from '../IProvider';

export interface IContactProvider extends IProvider {
  findContacts(domain: string, companyName: string): Promise<Array<{
    firstName: string;
    lastName: string;
    jobTitle?: string;
    department?: string;
    email?: string;
    phone?: string;
    linkedinUrl?: string;
    isDecisionMaker: boolean;
  }>>;
}

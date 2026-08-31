import { IProvider } from '../IProvider';

export interface ISocialProvider extends IProvider {
  discoverSocialProfiles(domain: string, companyName: string): Promise<Array<{
    platform: string; // e.g., 'LinkedIn', 'Twitter', 'Facebook'
    profileUrl: string;
    handle?: string;
    followersCount?: number;
  }>>;
}

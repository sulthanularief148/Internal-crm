import { DigitalPresenceStatus } from '../../models/CompanyIntelligenceDTO';

export class DigitalPresenceAnalyzer {
  analyze(data: any): DigitalPresenceStatus {
    const checkPresence = (val: string) => val ? 'Present' : 'Missing';
    
    return {
      website: checkPresence(data.website),
      professionalEmail: this.isProfessionalEmail(data.email) ? 'Present' : 'Missing',
      socialLinks: checkPresence(data.facebookUrl || data.twitterUrl || data.instagramUrl),
      googleBusinessUrl: checkPresence(data.googleBusinessUrl),
      linkedinUrl: checkPresence(data.linkedinUrl)
    };
  }

  private isProfessionalEmail(email?: string): boolean {
    if (!email) return false;
    const freeProviders = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'];
    const domain = email.split('@')[1];
    if (!domain) return false;
    return !freeProviders.includes(domain.toLowerCase());
  }

  calculateScore(status: DigitalPresenceStatus): number {
    let score = 0;
    if (status.website === 'Present') score += 40;
    if (status.professionalEmail === 'Present') score += 20;
    if (status.linkedinUrl === 'Present') score += 20;
    if (status.googleBusinessUrl === 'Present') score += 10;
    if (status.socialLinks === 'Present') score += 10;
    return score;
  }
}

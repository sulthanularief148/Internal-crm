import { SearchProfileDTO } from '../../dto/discovery/DiscoveryDTOs';

export class SearchProfileEngine {
  
  public validateProfile(profile: SearchProfileDTO): boolean {
    if (!profile.name || profile.name.trim() === '') {
      throw new Error("Search Profile must have a valid name.");
    }

    if (profile.dailyLimit && profile.dailyLimit <= 0) {
      throw new Error("Daily limit must be greater than 0.");
    }

    if (profile.radiusKm && profile.radiusKm <= 0) {
      throw new Error("Radius must be greater than 0.");
    }

    return true;
  }

  public constructQuery(profile: SearchProfileDTO): string {
    let queryParts: string[] = [];

    if (profile.industry) queryParts.push(profile.industry);
    if (profile.keywords) queryParts.push(profile.keywords);

    let locationParts: string[] = [];
    if (profile.city) locationParts.push(profile.city);
    if (profile.state) locationParts.push(profile.state);
    if (profile.country) locationParts.push(profile.country);
    if (profile.postalCode) locationParts.push(profile.postalCode);
    
    if (locationParts.length > 0) {
      queryParts.push(`IN ${locationParts.join(', ')}`);
    } else if (profile.location) {
      queryParts.push(`IN ${profile.location}`);
    }

    return queryParts.join(' ').trim();
  }
}

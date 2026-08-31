export class SocialProfileEngine {
  public normalize(rawSocial: any): any[] {
    if (!rawSocial || !Array.isArray(rawSocial)) return [];
    return rawSocial.map(profile => ({
      platform: profile.platform || 'Unknown',
      profileUrl: profile.profileUrl || '',
      handle: profile.handle || null,
      followersCount: profile.followersCount || null,
      engagementRate: profile.engagementRate || null
    }));
  }
}

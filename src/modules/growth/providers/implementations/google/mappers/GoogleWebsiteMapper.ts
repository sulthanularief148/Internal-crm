import { WebsiteDTO } from '../../../../dto/providers/ProviderDTOs';

export class GoogleWebsiteMapper {
  public static map(googlePlace: any): WebsiteDTO | undefined {
    if (!googlePlace.website) return undefined;

    return {
      url: googlePlace.website,
      hasSsl: googlePlace.website.startsWith('https://')
    };
  }
}

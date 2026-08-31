import { CompanyDTO } from '../../../../dto/providers/ProviderDTOs';
import { GoogleContactMapper } from './GoogleContactMapper';
import { GoogleLocationMapper } from './GoogleLocationMapper';
import { GoogleWebsiteMapper } from './GoogleWebsiteMapper';
import { GoogleCategoryMapper } from './GoogleCategoryMapper';

export class GoogleCompanyMapper {
  public static map(googlePlace: any): CompanyDTO {
    return {
      name: googlePlace.name || 'Unknown Business',
      description: googlePlace.editorial_summary?.overview || undefined,
      phone: googlePlace.international_phone_number || googlePlace.formatted_phone_number,
      website: GoogleWebsiteMapper.map(googlePlace),
      location: GoogleLocationMapper.map(googlePlace),
      category: GoogleCategoryMapper.map(googlePlace),
      contacts: GoogleContactMapper.map(googlePlace)
    };
  }
}

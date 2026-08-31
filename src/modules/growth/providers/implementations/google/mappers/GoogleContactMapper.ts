import { ContactDTO } from '../../../../dto/providers/ProviderDTOs';

export class GoogleContactMapper {
  public static map(googlePlace: any): ContactDTO[] {
    // Google Places typically doesn't return structured contact individuals
    // It returns generic business phone numbers.
    const contacts: ContactDTO[] = [];
    
    if (googlePlace.international_phone_number || googlePlace.formatted_phone_number) {
      contacts.push({
        phone: googlePlace.international_phone_number || googlePlace.formatted_phone_number,
        jobTitle: 'General Contact'
      });
    }

    return contacts;
  }
}

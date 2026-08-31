import { LocationDTO } from '../../../../dto/providers/ProviderDTOs';

export class GoogleLocationMapper {
  public static map(googlePlace: any): LocationDTO | undefined {
    if (!googlePlace.formatted_address && !googlePlace.geometry) return undefined;

    // A more advanced implementation would parse address_components array
    let city, state, country, postalCode;
    
    if (googlePlace.address_components) {
      for (const component of googlePlace.address_components) {
        if (component.types.includes('locality')) city = component.long_name;
        if (component.types.includes('administrative_area_level_1')) state = component.short_name;
        if (component.types.includes('country')) country = component.long_name;
        if (component.types.includes('postal_code')) postalCode = component.long_name;
      }
    }

    return {
      address: googlePlace.formatted_address,
      city,
      state,
      country,
      postalCode,
      coordinates: googlePlace.geometry?.location ? {
        latitude: googlePlace.geometry.location.lat,
        longitude: googlePlace.geometry.location.lng
      } : undefined
    };
  }
}

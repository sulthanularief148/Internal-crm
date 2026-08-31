import { BusinessCategoryDTO } from '../../../../dto/providers/ProviderDTOs';

export class GoogleCategoryMapper {
  public static map(googlePlace: any): BusinessCategoryDTO | undefined {
    if (!googlePlace.types || !Array.isArray(googlePlace.types) || googlePlace.types.length === 0) {
      return undefined;
    }

    const types = googlePlace.types;
    // Format types from 'accounting' to 'Accounting'
    const formattedTypes = types.map((t: string) => 
      t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    );

    return {
      primary: formattedTypes[0],
      secondary: formattedTypes.slice(1)
    };
  }
}

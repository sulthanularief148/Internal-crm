export class BusinessCategoryEngine {
  public normalize(rawCategory: any): any {
    if (!rawCategory) return null;
    return {
      primaryCategory: rawCategory.primaryCategory || null,
      secondaryCategories: rawCategory.secondaryCategories || [],
      naicsCode: rawCategory.naicsCode || null,
      sicCode: rawCategory.sicCode || null
    };
  }
}

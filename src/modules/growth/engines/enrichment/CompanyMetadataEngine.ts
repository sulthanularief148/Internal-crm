export class CompanyMetadataEngine {
  public normalize(rawMetadata: any): any {
    if (!rawMetadata) return null;
    return {
      foundedYear: rawMetadata.foundedYear || null,
      employeeCountRange: rawMetadata.employeeCountRange || null,
      estimatedRevenueRange: rawMetadata.estimatedRevenueRange || null,
      taxId: rawMetadata.taxId || null,
      legalName: rawMetadata.legalName || null
    };
  }
}

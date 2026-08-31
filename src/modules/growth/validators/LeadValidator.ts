export class LeadValidator {
  static validate(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.companyId) {
      errors.push('Company ID is required to create a lead.');
    }

    if (data.leadScore !== undefined && (data.leadScore < 0 || data.leadScore > 100)) {
      errors.push('Lead score must be between 0 and 100.');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

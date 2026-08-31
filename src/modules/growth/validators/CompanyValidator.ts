import { WebsiteValidator } from './WebsiteValidator';
import { PhoneValidator } from './PhoneValidator';

export class CompanyValidator {
  static validate(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.companyName || data.companyName.trim().length < 2) {
      errors.push('Company name is required and must be at least 2 characters.');
    }

    if (data.domain && !WebsiteValidator.isValid(data.domain)) {
      errors.push('Invalid domain format.');
    }

    if (data.phone && !PhoneValidator.isValid(data.phone)) {
      errors.push('Invalid phone format.');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

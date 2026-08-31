import { EmailValidator } from './EmailValidator';
import { PhoneValidator } from './PhoneValidator';

export class ContactValidator {
  static validate(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.firstName && !data.lastName) {
      errors.push('At least a first name or last name is required.');
    }

    if (data.email && !EmailValidator.isValid(data.email)) {
      errors.push('Invalid email format.');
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

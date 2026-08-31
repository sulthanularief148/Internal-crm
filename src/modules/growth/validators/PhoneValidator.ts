export class PhoneValidator {
  static isValid(phone?: string): boolean {
    if (!phone) return false;
    const phoneRegex = /^\+?[\d\s-]{7,15}$/;
    return phoneRegex.test(phone);
  }
}

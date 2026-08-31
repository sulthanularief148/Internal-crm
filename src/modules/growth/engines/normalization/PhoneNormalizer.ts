export class PhoneNormalizer {
  static normalize(phone?: string): string {
    if (!phone) return '';
    return phone.replace(/[^\d+]/g, '');
  }
}

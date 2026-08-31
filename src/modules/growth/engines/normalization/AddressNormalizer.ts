export class AddressNormalizer {
  static normalize(address?: string): string {
    if (!address) return '';
    return address.replace(/\s+/g, ' ').trim();
  }
}

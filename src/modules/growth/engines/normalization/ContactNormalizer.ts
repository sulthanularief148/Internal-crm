export class ContactNormalizer {
  static normalizeEmail(email?: string): string {
    if (!email) return '';
    return email.trim().toLowerCase();
  }

  static normalizeName(name?: string): string {
    if (!name) return '';
    return name.replace(/\s+/g, ' ').trim().replace(/\w\S*/g, (txt) => {
      return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
  }
}

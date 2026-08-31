export class CompanyNormalizer {
  static normalizeName(name?: string): string {
    if (!name) return '';
    let normalized = name.replace(/\s+/g, ' ').trim();
    return normalized.replace(/\w\S*/g, (txt) => {
      return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
  }
}

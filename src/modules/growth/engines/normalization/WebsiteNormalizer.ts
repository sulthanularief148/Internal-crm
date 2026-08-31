export class WebsiteNormalizer {
  static normalizeURL(url?: string): string {
    if (!url) return '';
    let normalized = url.trim().toLowerCase();
    if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
      normalized = 'https://' + normalized;
    }
    return normalized;
  }

  static extractDomain(url?: string): string {
    if (!url) return '';
    try {
      let normalized = this.normalizeURL(url);
      const parsedUrl = new URL(normalized);
      let domain = parsedUrl.hostname;
      if (domain.startsWith('www.')) {
        domain = domain.replace('www.', '');
      }
      return domain;
    } catch (e) {
      return '';
    }
  }
}

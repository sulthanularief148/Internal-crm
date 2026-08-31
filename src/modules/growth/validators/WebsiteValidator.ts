export class WebsiteValidator {
  static isValid(url?: string): boolean {
    if (!url) return false;
    const urlRegex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    return urlRegex.test(url);
  }
}

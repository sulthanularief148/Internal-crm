export interface IHtmlParser {
  parse(html: string): void;
  extractMetaTags(): Record<string, string>;
  extractTitle(): string | null;
  extractHeadings(): Record<string, string[]>; // e.g. { h1: ['Welcome'], h2: ['Features'] }
  extractLinks(): Array<{ href: string; text: string; isNofollow: boolean }>;
  extractImages(): Array<{ src: string; alt: string }>;
  extractScripts(): Array<{ src: string; isAsync: boolean; isDefer: boolean }>;
}

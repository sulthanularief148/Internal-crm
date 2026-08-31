import { IHtmlParser } from './IHtmlParser';

export class DomParser implements IHtmlParser {
  private documentString: string = '';

  public parse(html: string): void {
    this.documentString = html;
    // In a real Node environment, you would use JSDOM or Cheerio here.
    // For this architectural scaffolding, we are just storing the string.
  }

  public extractMetaTags(): Record<string, string> { return {}; }
  public extractTitle(): string | null { return null; }
  public extractHeadings(): Record<string, string[]> { return {}; }
  public extractLinks(): Array<{ href: string; text: string; isNofollow: boolean }> { return []; }
  public extractImages(): Array<{ src: string; alt: string }> { return []; }
  public extractScripts(): Array<{ src: string; isAsync: boolean; isDefer: boolean }> { return []; }
}

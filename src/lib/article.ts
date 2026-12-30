/** Helpers for writing articles that work in the browser and on the server. */
export const ARTICLE_SITE = 'https://webfarmtech.com/insights';

export interface ArticleSection {
  subtitle: string;
  text: string;
  image_url: string;
}

export function countWords(sections: ArticleSection[]): number {
  return sections.reduce((n, s) => n + `${s.subtitle} ${s.text}`.split(/\s+/).filter(Boolean).length, 0);
}

/** People read about 200 words a minute. */
export function readTime(words: number): string {
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

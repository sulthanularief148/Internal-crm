import { PaginationToken } from './Pagination';

export class SearchRequestBuilder {
  private keyword?: string;
  private location?: string;
  private radius?: number;
  private country?: string;
  private language?: string;
  private category?: string;
  private limit?: number;
  private openNow?: boolean;
  private businessStatus?: string[];
  private fields?: string[];
  private pageToken?: PaginationToken;

  public withKeyword(keyword: string): this {
    this.keyword = keyword;
    return this;
  }

  public withLocation(location: string): this {
    this.location = location;
    return this;
  }

  public withRadius(radius: number): this {
    this.radius = radius;
    return this;
  }

  public withCountry(country: string): this {
    this.country = country;
    return this;
  }

  public withLanguage(language: string): this {
    this.language = language;
    return this;
  }

  public withCategory(category: string): this {
    this.category = category;
    return this;
  }

  public withLimit(limit: number): this {
    this.limit = limit;
    return this;
  }

  public isOpenNow(openNow: boolean): this {
    this.openNow = openNow;
    return this;
  }

  public withBusinessStatus(status: string[]): this {
    this.businessStatus = status;
    return this;
  }

  public withFields(fields: string[]): this {
    this.fields = fields;
    return this;
  }

  public withPageToken(token: PaginationToken): this {
    this.pageToken = token;
    return this;
  }

  public build() {
    return {
      keyword: this.keyword,
      location: this.location,
      radius: this.radius,
      country: this.country,
      language: this.language,
      category: this.category,
      limit: this.limit,
      openNow: this.openNow,
      businessStatus: this.businessStatus,
      fields: this.fields,
      pageToken: this.pageToken
    };
  }
}

export type SearchRequest = ReturnType<SearchRequestBuilder['build']>;

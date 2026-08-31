export interface PaginationToken {
  token: string;
  type: 'next' | 'previous' | 'cursor';
}

export interface PageState {
  currentPage: number;
  remainingPages?: number;
  totalResults?: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProviderPagination {
  state: PageState;
  nextPageToken?: PaginationToken;
  previousCursor?: PaginationToken;
}

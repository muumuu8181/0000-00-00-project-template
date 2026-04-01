export interface Citation {
  id: string;
  type: string;
  title: string;
  author?: string;
  year?: string;
  journal?: string;
  doi?: string;
  url?: string;
  bibtex?: string;
}

export interface SearchResult {
  doi: string;
  title: string;
  author: string;
  year: string;
}

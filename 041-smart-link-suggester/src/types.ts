export interface Note {
  path: string;
  content: string;
  tags?: string[];
  links?: string[]; // paths of linked notes
}

export interface Recommendation {
  path: string;
  score: number;
  reason: string;
}

export type Token = string;

export interface Tokenizer {
  tokenize(text: string): Token[];
}

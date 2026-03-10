import { Tokenizer } from '../types';
import { SimpleTokenizer } from './Tokenizer';

export class TfIdf {
  private tokenizer: Tokenizer;
  private documents: Map<string, string[]>; // path -> tokens
  private docFrequencies: Map<string, number>; // term -> number of docs containing it
  private totalDocs: number;

  constructor(tokenizer: Tokenizer = new SimpleTokenizer()) {
    this.tokenizer = tokenizer;
    this.documents = new Map();
    this.docFrequencies = new Map();
    this.totalDocs = 0;
  }

  public addDocument(path: string, content: string): void {
    if (this.documents.has(path)) {
      this.removeDocument(path);
    }

    const tokens = this.tokenizer.tokenize(content);
    const uniqueTokens = new Set(tokens);

    this.documents.set(path, tokens);
    this.totalDocs++;

    for (const token of uniqueTokens) {
      this.docFrequencies.set(token, (this.docFrequencies.get(token) || 0) + 1);
    }
  }

  public removeDocument(path: string): void {
    const tokens = this.documents.get(path);
    if (!tokens) return;

    const uniqueTokens = new Set(tokens);
    for (const token of uniqueTokens) {
      const count = this.docFrequencies.get(token);
      if (count !== undefined) {
        if (count <= 1) {
          this.docFrequencies.delete(token);
        } else {
          this.docFrequencies.set(token, count - 1);
        }
      }
    }

    this.documents.delete(path);
    this.totalDocs--;
  }

  public getVector(tokens: string[]): Map<string, number> {
    const vector = new Map<string, number>();
    const termCounts = new Map<string, number>();

    // TF Calculation
    for (const token of tokens) {
      termCounts.set(token, (termCounts.get(token) || 0) + 1);
    }

    const totalTerms = tokens.length;
    if (totalTerms === 0) return vector;

    for (const [term, count] of termCounts) {
      // TF = count / totalTerms
      const tf = count / totalTerms;

      // IDF Calculation
      // idf = log(N / (df + 1)) + 1 (smoothing)
      const df = this.docFrequencies.get(term) || 0;
      const idf = Math.log((this.totalDocs + 1) / (df + 1)) + 1;

      vector.set(term, tf * idf);
    }

    return vector;
  }

  public getDocumentVector(path: string): Map<string, number> | null {
    const tokens = this.documents.get(path);
    if (!tokens) return null;
    return this.getVector(tokens);
  }
}

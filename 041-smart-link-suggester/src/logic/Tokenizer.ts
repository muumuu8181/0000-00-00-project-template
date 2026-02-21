import { Tokenizer } from '../types';

export class SimpleTokenizer implements Tokenizer {
  tokenize(text: string): string[] {
    if (!text) return [];

    // Remove punctuation, lowercase, and split by whitespace
    return text
      .toLowerCase()
      .replace(/[^\w\s]|_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(token => token.length > 2); // Filter out short words
  }
}

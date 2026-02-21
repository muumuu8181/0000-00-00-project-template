import { Readability } from '@mozilla/readability';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

export interface ArticleData {
  title: string;
  content: string;
  textContent: string;
  length: number;
  excerpt: string;
  byline: string;
  dir: string;
  siteName: string;
  lang: string;
}

export interface MarkdownResult {
  title: string;
  markdown: string;
  excerpt: string;
  byline: string;
  siteName: string;
  originalUrl: string;
}

export class MarkdownConverter {
  private turndownService: TurndownService;

  constructor() {
    this.turndownService = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced',
      emDelimiter: '*',
    });
    this.turndownService.use(gfm);

    // Custom rule to improve image handling if needed
    this.turndownService.addRule('images', {
      filter: 'img',
      replacement: function (_content, node) {
        const alt = (node as HTMLImageElement).alt || '';
        const src = (node as HTMLImageElement).getAttribute('src') || '';
        const title = (node as HTMLImageElement).title || '';
        const titlePart = title ? ' "' + title + '"' : '';
        return src ? '![' + alt + '](' + src + titlePart + ')' : '';
      }
    });
  }

  /**
   * Converts a DOM Document to Markdown.
   * @param document The DOM Document to parse.
   * @param url The original URL of the page (for resolving relative links).
   */
  public convert(document: Document, url: string): MarkdownResult {
    // Clone the document to avoid modifying the original if passed by reference
    const docClone = document.cloneNode(true) as Document;

    // Readability works best if we give it a URL
    // We can't easily change document.baseURI in JSDOM sometimes, but Readability takes options?
    // Actually Readability constructor takes (doc, options).

    const reader = new Readability(docClone, {
      debug: false,
      charThreshold: 0,
      keepClasses: false,
      nbTopCandidates: 5,
    });

    const article = reader.parse();

    if (!article) {
      throw new Error('Failed to parse article content');
    }

    const markdown = this.turndownService.turndown(article.content);

    return {
      title: article.title,
      markdown: markdown,
      excerpt: article.excerpt || '',
      byline: article.byline || '',
      siteName: article.siteName || '',
      originalUrl: url,
    };
  }

  /**
   * Helper to convert raw HTML string to Markdown (useful for testing or snippets).
   * Requires a DOMParser implementation (browser or JSDOM).
   */
  public convertHtml(html: string, url: string): MarkdownResult {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    return this.convert(doc, url);
  }
}

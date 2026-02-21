import { describe, it, expect } from 'vitest';
import { MarkdownConverter } from '../src/core/markdown';

describe('MarkdownConverter', () => {
  const converter = new MarkdownConverter();
  const url = 'http://example.com/article';

  it('converts simple HTML article to Markdown', () => {
    const html = `
      <html>
        <head><title>Test Article</title></head>
        <body>
          <article>
            <h1>Main Header</h1>
            <p>This is a paragraph.</p>
            <ul>
              <li>Item 1</li>
              <li>Item 2</li>
            </ul>
          </article>
        </body>
      </html>
    `;

    const result = converter.convertHtml(html, url);

    expect(result.title).toBe('Test Article');
    expect(result.markdown).toContain('# Main Header');
    expect(result.markdown).toContain('This is a paragraph.');
    expect(result.markdown).toContain('*   Item 1');
    expect(result.originalUrl).toBe(url);
  });

  it('handles images correctly', () => {
    const html = `
      <html>
        <body>
          <article>
            <p>Here is an image:</p>
            <img src="http://example.com/image.png" alt="An image" title="Image Title" />
          </article>
        </body>
      </html>
    `;

    const result = converter.convertHtml(html, url);
    // Turndown image rule: ![alt](src "title")
    expect(result.markdown).toContain('![An image](http://example.com/image.png "Image Title")');
  });

  it('handles empty or malformed HTML gracefully', () => {
    // Readability usually throws if content is insufficient, let's see.
    // Actually, Readability returns null if it can't find content. Our wrapper throws.
    const html = '<html><body></body></html>';

    // We expect it to throw or return empty if we handle it.
    // In our code: if (!article) throw new Error(...)
    expect(() => converter.convertHtml(html, url)).toThrow('Failed to parse article content');
  });

  it('extracts excerpt and byline', () => {
     const html = `
      <html>
        <head>
          <meta name="description" content="A short summary of the article." />
          <meta name="author" content="John Doe" />
        </head>
        <body>
          <p>Content here.</p>
          <div class="byline">By John Doe</div>
        </body>
      </html>
    `;
    const result = converter.convertHtml(html, url);
    expect(result.excerpt).toBe('A short summary of the article.');
    expect(result.byline).toBe('John Doe');
  });
});

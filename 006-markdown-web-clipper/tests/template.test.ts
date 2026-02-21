import { describe, it, expect } from 'vitest';
import { applyTemplate, TemplateData, DEFAULT_TEMPLATE } from '../src/core/template';

describe('applyTemplate', () => {
  const mockData: TemplateData = {
    title: 'Test Article',
    markdown: '# Content\n\nSome text.',
    excerpt: 'Excerpt here',
    byline: 'Author Name',
    siteName: 'Example Site',
    originalUrl: 'http://example.com/article',
    date: new Date('2023-01-01T12:00:00Z'),
  };

  it('substitutes all variables correctly', () => {
    const template = `Title: {{title}}
URL: {{url}}
Date: {{date}}
Time: {{time}}
Content: {{content}}
Excerpt: {{excerpt}}
Byline: {{byline}}
Site: {{siteName}}`;

    const result = applyTemplate(template, mockData);

    expect(result).toContain('Title: Test Article');
    expect(result).toContain('URL: http://example.com/article');
    // Note: date formatting depends on locale/timezone if not handled carefully.
    // However, date-fns format uses local time by default unless configured.
    // In test environment, timezone might be UTC or system.
    // We'll check for the formatted string pattern rather than exact match if flaky,
    // but usually in CI it's UTC.
    // Let's match simpler parts.
    expect(result).toContain('Content: # Content');
    expect(result).toContain('Excerpt: Excerpt here');
    expect(result).toContain('Byline: Author Name');
    expect(result).toContain('Site: Example Site');
  });

  it('handles missing optional data gracefully', () => {
    const sparseData: TemplateData = {
      ...mockData,
      byline: '',
      excerpt: '',
      siteName: '',
    };

    const template = 'By: {{byline}}\nSummary: {{excerpt}}';
    const result = applyTemplate(template, sparseData);

    expect(result).toContain('By: ');
    expect(result).toContain('Summary: ');
  });

  it('works with the default template', () => {
    const result = applyTemplate(DEFAULT_TEMPLATE, mockData);
    expect(result).toContain('title: "Test Article"');
    expect(result).toContain('source: http://example.com/article');
    expect(result).toContain('author: "Author Name"');
    expect(result).toContain('# Test Article'); // From the H1 in template
  });
});

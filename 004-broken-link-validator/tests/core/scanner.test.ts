import { describe, it, expect, beforeEach } from 'vitest';
import { PageScanner } from '../../src/core/scanner';

describe('PageScanner', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('scans links correctly and deduplicates by URL', () => {
    document.body.innerHTML = `
      <a href="https://example.com/1">Link 1</a>
      <a href="https://example.com/2">Link 2</a>
      <a href="https://example.com/1">Link 1 again</a>
    `;

    const scanner = new PageScanner();
    const reports = scanner.scan();

    expect(reports.length).toBe(2);
    expect(reports.find((r) => r.url === 'https://example.com/1')?.count).toBe(2);
    expect(reports.find((r) => r.url === 'https://example.com/2')?.count).toBe(1);
  });

  it('filters out non-http links', () => {
    document.body.innerHTML = `
      <a href="javascript:void(0)">JS</a>
      <a href="mailto:test@test.com">Mail</a>
      <a href="tel:123">Tel</a>
    `;

    const scanner = new PageScanner();
    const reports = scanner.scan();
    expect(reports.length).toBe(0);
  });

  it('detects internal anchor errors', () => {
    // In JSDOM, href="#missing" resolves to http://localhost:3000/#missing (or whatever base is)
    document.body.innerHTML = `<a href="#missing">Broken Anchor</a>`;

    const scanner = new PageScanner();
    const reports = scanner.scan();

    expect(reports.length).toBe(1);
    expect(reports[0].status).not.toBeNull();
    expect(reports[0].status?.statusCode).toBe(404);
    expect(reports[0].status?.statusText).toBe('Anchor Not Found');
  });

  it('validates existing internal anchor', () => {
    document.body.innerHTML = `
        <a href="#existing">Good Anchor</a>
        <div id="existing">Target</div>
     `;

    const scanner = new PageScanner();
    const reports = scanner.scan();

    expect(reports.length).toBe(1);
    expect(reports[0].status).not.toBeNull();
    expect(reports[0].status?.statusCode).toBe(200);
    expect(reports[0].status?.ok).toBe(true);
  });
});

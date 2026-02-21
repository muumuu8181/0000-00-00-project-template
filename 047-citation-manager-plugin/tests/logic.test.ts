import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { parseBibTeX } from '../src/bibtex-parser';
import { CrossRefClient } from '../src/crossref-client';

describe('BibTeX Parser', () => {
  it('parses a simple BibTeX entry', () => {
    const bibtex = `@article{citekey,
      title={Test Title},
      author={Test Author},
      year={2023}
    }`;
    const result = parseBibTeX(bibtex);
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Test Title');
    expect(result[0].author).toBe('Test Author');
    expect(result[0].year).toBe('2023');
  });

  it('handles empty input', () => {
    expect(parseBibTeX('')).toHaveLength(0);
  });

  it('handles invalid bibtex gracefully', () => {
    // Depending on the parser, it might return empty or throw (caught internally)
    expect(parseBibTeX('not a bibtex string')).toHaveLength(0);
  });
});

describe('CrossRef Client', () => {
  let originalFetch: any;

  beforeEach(() => {
    originalFetch = global.fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('fetches citation by DOI', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve(`@article{doi:10.1038/nature12345, title={Nature Article}}`)
    } as Response);
    global.fetch = mockFetch;

    const client = new CrossRefClient();
    const result = await client.getCitationByDOI('10.1038/nature12345');

    expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('10.1038%2Fnature12345'),
        expect.objectContaining({ headers: expect.any(Object) })
    );
    expect(result).not.toBeNull();
    expect(result?.title).toBe('Nature Article');
  });

  it('handles 404 from CrossRef', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404
    } as Response);
    global.fetch = mockFetch;

    const client = new CrossRefClient();
    const result = await client.getCitationByDOI('10.0000/invalid');
    expect(result).toBeNull();
  });
});

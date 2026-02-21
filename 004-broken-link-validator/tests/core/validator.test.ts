import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LinkValidator } from '../../src/core/validator';

describe('LinkValidator', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('validates a successful link (HEAD)', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      statusText: 'OK',
      redirected: false,
    });
    vi.stubGlobal('fetch', mockFetch);

    const validator = new LinkValidator();
    const result = await validator.validate('https://example.com');

    expect(mockFetch).toHaveBeenCalledWith('https://example.com', expect.objectContaining({ method: 'HEAD' }));
    expect(result.statusCode).toBe(200);
    expect(result.ok).toBe(true);
  });

  it('retries with GET if HEAD returns 405', async () => {
    const mockFetch = vi.fn()
      .mockResolvedValueOnce({
        status: 405,
        ok: false,
      })
      .mockResolvedValueOnce({
        status: 200,
        ok: true,
        statusText: 'OK',
        redirected: false,
      });
    vi.stubGlobal('fetch', mockFetch);

    const validator = new LinkValidator();
    const result = await validator.validate('https://example.com');

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch).toHaveBeenNthCalledWith(1, 'https://example.com', expect.objectContaining({ method: 'HEAD' }));
    expect(mockFetch).toHaveBeenNthCalledWith(2, 'https://example.com', expect.objectContaining({ method: 'GET' }));
    expect(result.statusCode).toBe(200);
  });

  it('handles network errors', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error('Network error'));
    vi.stubGlobal('fetch', mockFetch);

    const validator = new LinkValidator();
    const result = await validator.validate('https://example.com');

    // Should try HEAD, then catch, then try GET, then catch
    // Expect fetch to be called twice (HEAD then GET)
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.statusCode).toBe(0);
    expect(result.error).toBe('Network error');
  });

  it('handles timeouts (AbortError)', async () => {
    const abortError = new Error('The user aborted a request.');
    abortError.name = 'AbortError';
    const mockFetch = vi.fn().mockRejectedValue(abortError);
    vi.stubGlobal('fetch', mockFetch);

    const validator = new LinkValidator();
    const result = await validator.validate('https://example.com');

    expect(result.statusCode).toBe(408);
    expect(result.statusText).toBe('Timeout');
  });
});

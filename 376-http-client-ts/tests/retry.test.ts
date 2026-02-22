import { describe, it, expect, vi } from 'vitest';
import { withRetry } from '../src/retry';

describe('Retry', () => {
  it('should retry on failure', async () => {
    const action = vi.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('success');

    const result = await withRetry(action, 2, 10);
    expect(result).toBe('success');
    expect(action).toHaveBeenCalledTimes(2);
  });

  it('should fail after max retries', async () => {
    const action = vi.fn().mockRejectedValue(new Error('fail'));

    await expect(withRetry(action, 2, 10)).rejects.toThrow('fail');
    expect(action).toHaveBeenCalledTimes(3); // Initial + 2 retries
  });

  it('should not retry if shouldRetry returns false', async () => {
    const action = vi.fn().mockRejectedValue(new Error('fail'));
    const shouldRetry = vi.fn().mockReturnValue(false);

    await expect(withRetry(action, 2, 10, shouldRetry)).rejects.toThrow('fail');
    expect(action).toHaveBeenCalledTimes(1);
  });
});

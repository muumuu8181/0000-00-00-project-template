import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CircuitBreaker } from '../src/circuit-breaker';
import { CircuitBreakerOpenError } from '../src/errors';

describe('CircuitBreaker', () => {
  let circuitBreaker: CircuitBreaker;

  beforeEach(() => {
    circuitBreaker = new CircuitBreaker({
      failureThreshold: 2,
      resetTimeout: 100,
    });
  });

  it('should be closed initially', async () => {
    const action = vi.fn().mockResolvedValue('success');
    const result = await circuitBreaker.execute(action);
    expect(result).toBe('success');
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('should open after failure threshold is reached', async () => {
    const action = vi.fn().mockRejectedValue(new Error('failure'));

    await expect(circuitBreaker.execute(action)).rejects.toThrow('failure');
    await expect(circuitBreaker.execute(action)).rejects.toThrow('failure');

    // Threshold reached (2 failures). Next call should fail with CircuitBreakerOpenError
    await expect(circuitBreaker.execute(action)).rejects.toThrow(CircuitBreakerOpenError);
    expect(action).toHaveBeenCalledTimes(2);
  });

  it('should transition to half-open after timeout', async () => {
    const action = vi.fn().mockRejectedValue(new Error('failure'));

    await expect(circuitBreaker.execute(action)).rejects.toThrow('failure');
    await expect(circuitBreaker.execute(action)).rejects.toThrow('failure');

    // Now OPEN.
    await expect(circuitBreaker.execute(action)).rejects.toThrow(CircuitBreakerOpenError);

    // Wait for reset timeout
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Should allow one call (HALF_OPEN)
    const successAction = vi.fn().mockResolvedValue('success');
    const result = await circuitBreaker.execute(successAction);

    expect(result).toBe('success');
    expect(successAction).toHaveBeenCalledTimes(1);

    // Should be CLOSED now
    await circuitBreaker.execute(successAction);
    expect(successAction).toHaveBeenCalledTimes(2);
  });

  it('should open again if half-open call fails', async () => {
    const action = vi.fn().mockRejectedValue(new Error('failure'));

    await expect(circuitBreaker.execute(action)).rejects.toThrow('failure');
    await expect(circuitBreaker.execute(action)).rejects.toThrow('failure');

    // Wait for reset timeout
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Should allow one call (HALF_OPEN). Fail it.
    await expect(circuitBreaker.execute(action)).rejects.toThrow('failure');

    // Should be OPEN again
    await expect(circuitBreaker.execute(action)).rejects.toThrow(CircuitBreakerOpenError);
  });
});

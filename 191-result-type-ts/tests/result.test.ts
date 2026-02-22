import { describe, it, expect } from 'vitest';
import { Result, ok, err, Ok, Err } from '../src/result';

describe('Result', () => {
  describe('Ok', () => {
    it('should create an Ok result', () => {
      const result = ok(42);
      expect(result.isOk()).toBe(true);
      expect(result.isErr()).toBe(false);
      expect(result.unwrap()).toBe(42);
      expect(result instanceof Ok).toBe(true);
    });

    it('should map value', () => {
      const result = ok(10).map((x) => x * 2);
      expect(result.unwrap()).toBe(20);
    });

    it('should mapErr (should not change Ok)', () => {
      const result = ok<number, string>(10).mapErr((e) => e + '!');
      expect(result.unwrap()).toBe(10);
    });

    it('should flatMap/andThen to Ok', () => {
      const result = ok(10).flatMap((x) => ok(x * 2));
      expect(result.unwrap()).toBe(20);
    });

    it('should flatMap/andThen to Err', () => {
      const result = ok(10).andThen((_x) => err('fail'));
      expect(result.isErr()).toBe(true);
      expect((result as any).error).toBe('fail');
    });

    it('should match ok', () => {
      const val = ok(10).match({
        ok: (v) => v * 2,
        err: (_e) => 0,
      });
      expect(val).toBe(20);
    });

    it('should unwrapOr', () => {
      expect(ok(10).unwrapOr(5)).toBe(10);
    });

    it('should unwrapOrElse', () => {
      expect(ok(10).unwrapOrElse(() => 5)).toBe(10);
    });
  });

  describe('Err', () => {
    it('should create an Err result', () => {
      const result = err('error');
      expect(result.isOk()).toBe(false);
      expect(result.isErr()).toBe(true);
      expect(result instanceof Err).toBe(true);
    });

    it('should throw on unwrap with default message', () => {
      const result = err('fail');
      expect(() => result.unwrap()).toThrow('Called unwrap on an Err value: fail');
    });

    it('should throw original error object on unwrap if it is an Error', () => {
      const error = new Error('fail');
      const result = err(error);
      expect(() => result.unwrap()).toThrow('fail');
    });

    it('should expect with custom message', () => {
      const result = err('fail');
      expect(() => result.expect('Boom')).toThrow('Boom: fail');
    });

    it('should map (should not change Err)', () => {
      const result = err<number, string>('fail').map((x) => x * 2);
      expect(result.isErr()).toBe(true);
      expect((result as any).error).toBe('fail');
    });

    it('should mapErr', () => {
      const result = err('fail').mapErr((e) => e + '!');
      expect((result as any).error).toBe('fail!');
    });

    it('should flatMap/andThen (should skip)', () => {
      const result = err('fail').andThen((x: number) => ok(x * 2));
      expect(result.isErr()).toBe(true);
    });

    it('should match err', () => {
      const val = err('fail').match({
        ok: (_v) => 'ok',
        err: (_e) => 'error',
      });
      expect(val).toBe('error');
    });

    it('should unwrapOr', () => {
      expect(err<number, string>('fail').unwrapOr(5)).toBe(5);
    });

    it('should unwrapOrElse', () => {
      expect(err<number, string>('fail').unwrapOrElse((_e) => 5)).toBe(5);
    });
  });

  describe('Boundary cases', () => {
    it('should handle null/undefined in Ok', () => {
      const result = ok(null);
      expect(result.unwrap()).toBeNull();
      const result2 = ok(undefined);
      expect(result2.unwrap()).toBeUndefined();
    });

    it('should handle null/undefined in Err', () => {
      const result = err(null);
      expect(() => result.unwrap()).toThrow('Called unwrap on an Err value: null');
    });
  });

  describe('Async Utilities', () => {
    it('should create Ok from resolved promise', async () => {
      const result = await Result.fromPromise(Promise.resolve(42));
      expect(result.isOk()).toBe(true);
      expect(result.unwrap()).toBe(42);
    });

    it('should create Err from rejected promise', async () => {
      const result = await Result.fromPromise(Promise.reject('fail'));
      expect(result.isErr()).toBe(true);
      expect((result as any).error).toBe('fail');
    });

    it('should try catch synchronous errors', () => {
      const result = Result.try(() => {
        throw new Error('boom');
      });
      expect(result.isErr()).toBe(true);
      expect((result as any).error.message).toBe('boom');
    });

    it('should return Ok from try if no error', () => {
      const result = Result.try(() => 42);
      expect(result.isOk()).toBe(true);
      expect(result.unwrap()).toBe(42);
    });
  });
});

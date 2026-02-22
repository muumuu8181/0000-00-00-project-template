import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CircuitBreaker, CircuitBreakerState, CircuitBreakerOpenError } from "../src/index.js";

describe("CircuitBreaker", () => {
  let breaker: CircuitBreaker;

  beforeEach(() => {
    vi.useFakeTimers();
    breaker = new CircuitBreaker({
      failureThreshold: 3,
      resetTimeout: 1000,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should start in CLOSED state", () => {
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED);
  });

  it("should execute function successfully in CLOSED state", async () => {
    const fn = vi.fn().mockResolvedValue("success");
    const result = await breaker.fire(fn);
    expect(result).toBe("success");
    expect(fn).toHaveBeenCalled();
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED);
  });

  it("should switch to OPEN state after failure threshold reached", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("failure"));

    // 1st failure
    await expect(breaker.fire(fn)).rejects.toThrow("failure");
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED);

    // 2nd failure
    await expect(breaker.fire(fn)).rejects.toThrow("failure");
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED);

    // 3rd failure -> OPEN
    await expect(breaker.fire(fn)).rejects.toThrow("failure");
    expect(breaker.getState()).toBe(CircuitBreakerState.OPEN);
  });

  it("should reject calls immediately when OPEN", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("failure"));

    // Force OPEN
    for (let i = 0; i < 3; i++) {
      await expect(breaker.fire(fn)).rejects.toThrow("failure");
    }

    expect(breaker.getState()).toBe(CircuitBreakerState.OPEN);

    // Should throw CircuitBreakerOpenError immediately
    const successFn = vi.fn().mockResolvedValue("success");
    await expect(breaker.fire(successFn)).rejects.toThrow(CircuitBreakerOpenError);
    expect(successFn).not.toHaveBeenCalled();
  });

  it("should transition to HALF_OPEN after timeout", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("failure"));

    // Force OPEN
    for (let i = 0; i < 3; i++) {
      await expect(breaker.fire(fn)).rejects.toThrow("failure");
    }

    // Advance time
    vi.advanceTimersByTime(1100);

    // Next call should transition to HALF_OPEN
    // But fire() checks state first. If OPEN, checks time.
    // If time passed, transitions to HALF_OPEN then executes.

    // We expect the *next* call to execute.
    const successFn = vi.fn().mockResolvedValue("success");
    const result = await breaker.fire(successFn);

    expect(result).toBe("success");
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED); // Success -> CLOSED
  });

  it("should fail again in HALF_OPEN and return to OPEN", async () => {
    const failFn = vi.fn().mockRejectedValue(new Error("failure"));

    // Force OPEN
    for (let i = 0; i < 3; i++) {
      await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    }

    // Advance time
    vi.advanceTimersByTime(1100);

    // Next call fails -> Back to OPEN
    await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    expect(breaker.getState()).toBe(CircuitBreakerState.OPEN);
  });

  it("should emit events correctly", async () => {
    const openSpy = vi.fn();
    const closeSpy = vi.fn();
    const halfOpenSpy = vi.fn();
    const failureSpy = vi.fn();
    const successSpy = vi.fn();

    breaker.on("open", openSpy);
    breaker.on("close", closeSpy);
    breaker.on("halfOpen", halfOpenSpy);
    breaker.on("failure", failureSpy);
    breaker.on("success", successSpy);

    const failFn = vi.fn().mockRejectedValue(new Error("failure"));
    const successFn = vi.fn().mockResolvedValue("success");

    // 3 Failures -> Open
    for (let i = 0; i < 3; i++) {
      await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    }

    expect(failureSpy).toHaveBeenCalledTimes(3);
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(breaker.getState()).toBe(CircuitBreakerState.OPEN);

    // Advance time -> Half Open
    vi.advanceTimersByTime(1100);

    // Next call triggers halfOpen
    // Wait, transition happens inside fire()
    await breaker.fire(successFn);

    expect(halfOpenSpy).toHaveBeenCalledTimes(1);
    expect(successSpy).toHaveBeenCalledTimes(1);
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED);
  });

  it("should reset failure count after a successful execution in CLOSED state", async () => {
    const failFn = vi.fn().mockRejectedValue(new Error("failure"));
    const successFn = vi.fn().mockResolvedValue("success");

    // 2 failures (threshold is 3)
    await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED);

    // 1 success -> should reset count
    await breaker.fire(successFn);

    // 2 more failures -> count should be 2, not 4 (Open)
    await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    expect(breaker.getState()).toBe(CircuitBreakerState.CLOSED);

    // 1 more failure -> count 3 -> Open
    await expect(breaker.fire(failFn)).rejects.toThrow("failure");
    expect(breaker.getState()).toBe(CircuitBreakerState.OPEN);
  });
});

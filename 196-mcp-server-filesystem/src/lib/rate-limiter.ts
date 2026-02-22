export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private readonly maxTokens: number;
  private readonly refillRate: number; // tokens per ms

  /**
   * @param maxTokens Maximum number of tokens in the bucket (burst capacity).
   * @param refillIntervalMs Time in milliseconds to refill the bucket completely.
   */
  constructor(maxTokens: number = 100, refillIntervalMs: number = 60000) {
    this.maxTokens = maxTokens;
    this.tokens = maxTokens;
    this.refillRate = maxTokens / refillIntervalMs;
    this.lastRefill = Date.now();
  }

  /**
   * Attempts to consume a token.
   * @returns true if a token was consumed, false otherwise.
   */
  check(): boolean {
    this.refill();
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return true;
    }
    return false;
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const newTokens = elapsed * this.refillRate;
    if (newTokens > 0) {
      this.tokens = Math.min(this.maxTokens, this.tokens + newTokens);
      this.lastRefill = now;
    }
  }
}

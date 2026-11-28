import { describe, expect, it } from "vitest";
import { InMemoryRateLimiter } from "../rateLimit";

describe("InMemoryRateLimiter", () => {
  it("allows requests up to maxRequests and blocks the next within window", () => {
    const limiter = new InMemoryRateLimiter({ maxRequests: 3, windowMs: 10_000 });
    expect(limiter.check("1.2.3.4", 1000)).toEqual({ allowed: true, remaining: 2 });
    expect(limiter.check("1.2.3.4", 2000)).toEqual({ allowed: true, remaining: 1 });
    expect(limiter.check("1.2.3.4", 3000)).toEqual({ allowed: true, remaining: 0 });
    expect(limiter.check("1.2.3.4", 4000)).toEqual({ allowed: false, remaining: 0 });
  });

  it("resets allowance after the sliding window expires", () => {
    const limiter = new InMemoryRateLimiter({ maxRequests: 2, windowMs: 5_000 });
    expect(limiter.check("1.2.3.4", 1000).allowed).toBe(true);
    expect(limiter.check("1.2.3.4", 2000).allowed).toBe(true);
    expect(limiter.check("1.2.3.4", 3000).allowed).toBe(false);
    expect(limiter.check("1.2.3.4", 7000).allowed).toBe(true);
  });

  it("tracks different IPs independently", () => {
    const limiter = new InMemoryRateLimiter({ maxRequests: 1, windowMs: 10_000 });
    expect(limiter.check("1.1.1.1", 1000).allowed).toBe(true);
    expect(limiter.check("2.2.2.2", 1000).allowed).toBe(true);
  });
});

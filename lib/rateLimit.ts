/**
 * Best-effort in-memory per-IP sliding-window rate limiter.
 *
 * Important limitation: serverless functions on Vercel do not share memory
 * across instances, so this is a speed bump against bursts, not a hard wall.
 * Use SERVICE_PAUSED=true as the real kill switch if quota or abuse occurs.
 */

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 10,
  windowMs: 60_000,
};

export class InMemoryRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(config: RateLimitConfig = DEFAULT_CONFIG) {
    this.maxRequests = config.maxRequests;
    this.windowMs = config.windowMs;
  }

  check(key: string, now: number = Date.now()): { allowed: boolean; remaining: number } {
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      this.hits.set(key, recent);
      return { allowed: false, remaining: 0 };
    }

    recent.push(now);
    this.hits.set(key, recent);

    // Periodically prune stale keys so memory stays bounded.
    if (this.hits.size > 500) {
      for (const [k, timestamps] of this.hits.entries()) {
        if (timestamps.every((ts) => ts <= cutoff)) {
          this.hits.delete(k);
        }
      }
    }

    return { allowed: true, remaining: this.maxRequests - recent.length };
  }

  reset(): void {
    this.hits.clear();
  }
}

export const analyzeRateLimiter = new InMemoryRateLimiter();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

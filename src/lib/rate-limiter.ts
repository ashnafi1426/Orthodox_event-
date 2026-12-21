export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export interface RateLimiter {
  check(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
}

class InMemoryRateLimiter implements RateLimiter {
  private buckets = new Map<string, { count: number; resetAt: number }>();

  async check(
    key: string,
    limit: number,
    windowMs: number
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const entry = this.buckets.get(key);

    if (!entry || entry.resetAt <= now) {
      const resetAt = now + windowMs;
      this.buckets.set(key, { count: 1, resetAt });
      return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
    }

    if (entry.count >= limit) {
      return { allowed: false, remaining: 0, resetAt: entry.resetAt };
    }

    entry.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, limit - entry.count),
      resetAt: entry.resetAt,
    };
  }
}

class UpstashRedisRateLimiter implements RateLimiter {
  constructor(
    private readonly url: string,
    private readonly token: string
  ) {}

  async check(
    key: string,
    limit: number,
    windowMs: number
  ): Promise<RateLimitResult> {
    const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
    const redisKey = `sephelia:rl:${key}`;

    try {
      const res = await fetch(`${this.url}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", redisKey],
          ["EXPIRE", redisKey, windowSec, "NX"],
        ]),
      });

      if (!res.ok) {
        return { allowed: true, remaining: 1, resetAt: Date.now() + windowMs };
      }

      const data = (await res.json()) as Array<{ result?: number }>;
      const count = Number(data[0]?.result ?? 1);
      return {
        allowed: count <= limit,
        remaining: Math.max(0, limit - count),
        resetAt: Date.now() + windowMs,
      };
    } catch {
      return { allowed: true, remaining: 1, resetAt: Date.now() + windowMs };
    }
  }
}

const memoryLimiter = new InMemoryRateLimiter();

export function getRateLimiter(): RateLimiter {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (upstashUrl && upstashToken) {
    return new UpstashRedisRateLimiter(upstashUrl, upstashToken);
  }
  return memoryLimiter;
}

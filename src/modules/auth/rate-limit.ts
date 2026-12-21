export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
export const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
export const RATE_LIMIT_MAX_ATTEMPTS = 15;

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateEntry>();

/**
 * Checks whether a key (e.g. IP or email) is currently rate-limited.
 */
export function checkRateLimit(
  key: string,
  now: number = Date.now()
): { allowed: boolean; retryAfterMs: number } {
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (entry.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return { allowed: false, retryAfterMs: entry.resetAt - now };
  }

  entry.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}

export function resetRateLimit(key: string): void {
  rateBuckets.delete(key);
}

export function isAccountLocked(
  lockedUntil: Date | null | undefined,
  now: number = Date.now()
): boolean {
  return Boolean(lockedUntil && lockedUntil.getTime() > now);
}

export function computeFailureUpdate(
  currentFailedCount: number,
  now: number = Date.now()
): { failedLoginCount: number; lockedUntil: Date | null; lockedNow: boolean } {
  const nextCount = currentFailedCount + 1;
  if (nextCount >= MAX_FAILED_LOGIN_ATTEMPTS) {
    return {
      failedLoginCount: nextCount,
      lockedUntil: new Date(now + LOCKOUT_DURATION_MS),
      lockedNow: true,
    };
  }
  return {
    failedLoginCount: nextCount,
    lockedUntil: null,
    lockedNow: false,
  };
}

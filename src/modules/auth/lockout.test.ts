// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  generateResetToken,
  hashPassword,
  hashResetToken,
  verifyPassword,
} from "./password";
import {
  MAX_FAILED_LOGIN_ATTEMPTS,
  RATE_LIMIT_MAX_ATTEMPTS,
  checkRateLimit,
  computeFailureUpdate,
  isAccountLocked,
  resetRateLimit,
} from "./rate-limit";
import { generateTotpCode, generateTotpSecret, verifyTotpCode } from "./totp";

describe("Auth security primitives", () => {
  it("hashes and verifies passwords with bcrypt cost >= 12", async () => {
    const hash = await hashPassword("StrongPass123!");
    expect(hash.startsWith("$2b$12$") || hash.startsWith("$2a$12$")).toBe(true);
    expect(await verifyPassword("StrongPass123!", hash)).toBe(true);
    expect(await verifyPassword("WrongPass123!", hash)).toBe(false);
  });

  it("locks account temporarily after MAX_FAILED_LOGIN_ATTEMPTS", () => {
    const now = 1_700_000_000_000;
    const fourth = computeFailureUpdate(MAX_FAILED_LOGIN_ATTEMPTS - 2, now);
    expect(fourth.lockedNow).toBe(false);
    expect(fourth.lockedUntil).toBeNull();

    const fifth = computeFailureUpdate(MAX_FAILED_LOGIN_ATTEMPTS - 1, now);
    expect(fifth.lockedNow).toBe(true);
    expect(fifth.lockedUntil).not.toBeNull();
    expect(isAccountLocked(fifth.lockedUntil, now + 60_000)).toBe(true);
    expect(isAccountLocked(fifth.lockedUntil, now + 20 * 60_000)).toBe(false);
  });

  it("enforces and resets rate limits", () => {
    const key = `test-ip-${Date.now()}`;
    for (let i = 0; i < RATE_LIMIT_MAX_ATTEMPTS; i++) {
      expect(checkRateLimit(key).allowed).toBe(true);
    }
    expect(checkRateLimit(key).allowed).toBe(false);
    resetRateLimit(key);
    expect(checkRateLimit(key).allowed).toBe(true);
  });

  it("generates and verifies RFC 6238 TOTP codes", () => {
    const secret = generateTotpSecret();
    const now = 1_700_000_000_000;
    const code = generateTotpCode(secret, now);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotpCode(secret, code, now)).toBe(true);
    expect(verifyTotpCode(secret, "000000", now)).toBe(false);
  });

  it("generates and hashes single-use reset tokens", () => {
    const { rawToken, tokenHash } = generateResetToken();
    expect(rawToken.length).toBe(64);
    expect(hashResetToken(rawToken)).toBe(tokenHash);
  });
});

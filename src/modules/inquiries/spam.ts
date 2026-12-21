import crypto from "node:crypto";

export const MIN_SUBMIT_DURATION_MS = 2000;
export const INQUIRY_RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const INQUIRY_RATE_MAX = 5;

const inquiryBuckets = new Map<string, { count: number; resetAt: number }>();

export function hashClientIp(ip: string): string {
  const salt = process.env.AUTH_SECRET || "sephelia-ip-salt";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function checkInquiryRateLimit(
  ipHash: string,
  now: number = Date.now()
): { allowed: boolean } {
  const entry = inquiryBuckets.get(ipHash);
  if (!entry || entry.resetAt <= now) {
    inquiryBuckets.set(ipHash, {
      count: 1,
      resetAt: now + INQUIRY_RATE_WINDOW_MS,
    });
    return { allowed: true };
  }

  if (entry.count >= INQUIRY_RATE_MAX) {
    return { allowed: false };
  }

  entry.count += 1;
  return { allowed: true };
}

export function resetInquiryRateLimit(ipHash: string): void {
  inquiryBuckets.delete(ipHash);
}

export function isSpamSubmission(input: {
  honeypot?: string;
  formLoadedAt: number;
  now?: number;
}): boolean {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return true;
  }
  const now = input.now ?? Date.now();
  if (now - input.formLoadedAt < MIN_SUBMIT_DURATION_MS) {
    return true;
  }
  return false;
}

export async function verifyTurnstileToken(
  token: string,
  ip: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return false;

  // Allow official Cloudflare test secret key in non-production environments
  if (
    secret === "1x0000000000000000000000000000000AA" &&
    token === "test-turnstile-token"
  ) {
    return true;
  }

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret,
          response: token,
          remoteip: ip,
        }),
      }
    );
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

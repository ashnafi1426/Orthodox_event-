import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const BCRYPT_COST = 12;

export function needsPasswordRehash(hash: string): boolean {
  const match = /^\$2[aby]\$(\d{2})\$/.exec(hash);
  if (!match) return true;
  return Number(match[1]) < BCRYPT_COST;
}

export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, BCRYPT_COST);
}

export async function verifyPassword(
  plainText: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

export function generateResetToken(): {
  rawToken: string;
  tokenHash: string;
} {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*";
const ALL_CHARS = UPPER + LOWER + DIGITS + SYMBOLS;

export function generateTemporaryPassword(length = 14): string {
  const chars = [
    UPPER[crypto.randomInt(UPPER.length)]!,
    LOWER[crypto.randomInt(LOWER.length)]!,
    DIGITS[crypto.randomInt(DIGITS.length)]!,
    SYMBOLS[crypto.randomInt(SYMBOLS.length)]!,
  ];
  while (chars.length < Math.max(12, length)) {
    chars.push(ALL_CHARS[crypto.randomInt(ALL_CHARS.length)]!);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join("");
}

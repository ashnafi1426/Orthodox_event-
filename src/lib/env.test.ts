import { describe, expect, it } from "vitest";
import { validateEnv } from "./env";

const validEnv = {
  DATABASE_URL: "postgresql://sephelia:sephelia@localhost:5432/sephelia_dev",
  AUTH_SECRET: "a-very-secure-secret-key-for-testing",
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  CLOUDINARY_CLOUD_NAME: "demo-cloud",
  CLOUDINARY_API_KEY: "demo-key",
  CLOUDINARY_API_SECRET: "demo-secret",
  RESEND_API_KEY: "re_test_123",
  CONTACT_EMAIL_TO: "contact@example.com",
  TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
  TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
};

describe("validateEnv", () => {
  it("parses valid environment variables", () => {
    const result = validateEnv(validEnv);
    expect(result.DATABASE_URL).toBe(validEnv.DATABASE_URL);
    expect(result.NEXT_PUBLIC_WHATSAPP_NUMBER).toBe("");
    expect(result.NEXT_PUBLIC_GA4_ID).toBe("");
  });

  it("throws when required variables are missing", () => {
    const { DATABASE_URL: _removed, ...incomplete } = validEnv;
    void _removed;
    expect(() => validateEnv(incomplete)).toThrow(
      /Invalid environment variables/
    );
  });

  it("throws when CONTACT_EMAIL_TO is not a valid email", () => {
    expect(() =>
      validateEnv({ ...validEnv, CONTACT_EMAIL_TO: "not-an-email" })
    ).toThrow(/CONTACT_EMAIL_TO/);
  });
});

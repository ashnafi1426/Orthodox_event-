// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { isValidPhoneNumber } from "./validation";
import { INQUIRY_RATE_MAX, hashClientIp, resetInquiryRateLimit } from "./spam";

const { mockCreateInquiry, mockResendSend } = vi.hoisted(() => ({
  mockCreateInquiry: vi.fn(async ({ data }) => ({
    id: "inq-1",
    ...data,
  })),
  mockResendSend: vi.fn(async () => ({ id: "email-1" })),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(
    async () => new Headers({ "x-forwarded-for": "203.0.113.10" })
  ),
}));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mockResendSend };
  },
}));

vi.mock("@/lib/db", () => ({
  db: {
    inquiry: {
      create: mockCreateInquiry,
    },
  },
}));

import { submitWeddingInquiryAction } from "./actions";

const validPayload = {
  fullName: "አበበ ጌታቸው",
  email: "abebe@example.com",
  phone: "+251911223344",
  weddingDate: "2027-06-15",
  preferredVenue: "Addis Ababa",
  guestCountRange: "100-250",
  ceremonyType: "teklil-melsi",
  services: ["planning", "church"],
  budgetRange: "prefer-to-discuss",
  message: "Looking forward to discussing our Teklil.",
  locale: "am" as const,
  consentPrivacy: true as const,
  honeypot: "",
  formLoadedAt: Date.now() - 10_000,
  turnstileToken: "test-turnstile-token",
};

describe("Phone validation", () => {
  it("accepts Ethiopian (+251, 09, 07) and international phone numbers", () => {
    expect(isValidPhoneNumber("+251911223344")).toBe(true);
    expect(isValidPhoneNumber("0911223344")).toBe(true);
    expect(isValidPhoneNumber("0711223344")).toBe(true);
    expect(isValidPhoneNumber("+1 (415) 555-2671")).toBe(true);
    expect(isValidPhoneNumber("123")).toBe(false);
    expect(isValidPhoneNumber("not-a-phone")).toBe(false);
  });
});

describe("Wedding inquiry submission, spam, rate limit & emails", () => {
  beforeEach(() => {
    process.env.TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA";
    process.env.RESEND_API_KEY = "re_live_mock_key";
    process.env.CONTACT_EMAIL_TO = "team@sephelia.com";
    resetInquiryRateLimit(hashClientIp("203.0.113.10"));
    mockCreateInquiry.mockClear();
    mockResendSend.mockClear();
  });

  it("rejects honeypot and too-fast bot submissions", async () => {
    const botHoneypot = await submitWeddingInquiryAction({
      ...validPayload,
      honeypot: "http://spam.example",
    });
    expect(botHoneypot.ok).toBe(false);
    expect(botHoneypot.errorCode).toBe("spamRejected");

    const botFast = await submitWeddingInquiryAction({
      ...validPayload,
      formLoadedAt: Date.now() - 100,
    });
    expect(botFast.ok).toBe(false);
    expect(botFast.errorCode).toBe("spamRejected");
    expect(mockCreateInquiry).not.toHaveBeenCalled();
  });

  it("stores Ge'ez fullName inquiry and sends admin + localized client emails", async () => {
    const res = await submitWeddingInquiryAction(validPayload);
    expect(res.ok).toBe(true);
    expect(res.inquiryId).toBe("inq-1");

    expect(mockCreateInquiry).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: "WEDDING",
          fullName: "አበበ ጌታቸው",
          locale: "am",
          status: "NEW",
          consentPrivacy: true,
        }),
      })
    );
    expect(mockResendSend).toHaveBeenCalledTimes(2);
  });

  it("preserves saved inquiry even when email delivery throws", async () => {
    mockResendSend.mockRejectedValueOnce(new Error("Resend outage"));
    mockResendSend.mockRejectedValueOnce(new Error("Resend outage"));

    const res = await submitWeddingInquiryAction(validPayload);
    expect(res.ok).toBe(true);
    expect(res.inquiryId).toBe("inq-1");
  });

  it("enforces per-IP rate limiting", async () => {
    for (let i = 0; i < INQUIRY_RATE_MAX; i++) {
      const okRes = await submitWeddingInquiryAction(validPayload);
      expect(okRes.ok).toBe(true);
    }

    const blocked = await submitWeddingInquiryAction(validPayload);
    expect(blocked.ok).toBe(false);
    expect(blocked.errorCode).toBe("rateLimited");
  });
});

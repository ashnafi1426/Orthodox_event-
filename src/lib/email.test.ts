// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
const sendSmtpMail = vi.hoisted(() => vi.fn());

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

vi.mock("./smtp", () => ({
  sendSmtpMail,
}));

import { isEmailConfigured, sendEmail } from "./email";

const mail = { to: "guest@example.com", subject: "Hello", text: "Text" };

describe("sendEmail", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    send.mockReset();
    sendSmtpMail.mockReset();
  });

  it("reports false when email is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("SMTP_USER", "");
    vi.stubEnv("SMTP_PASS", "");
    vi.stubEnv("MAIL_USERNAME", "");
    vi.stubEnv("MAIL_PASSWORD", "");
    expect(isEmailConfigured()).toBe(false);
    expect(await sendEmail(mail)).toBe(false);
    expect(send).not.toHaveBeenCalled();
    expect(sendSmtpMail).not.toHaveBeenCalled();
  });

  it("supports MAIL_USERNAME, MAIL_PASSWORD, and MAIL_FROM_ADDRESS", async () => {
    vi.stubEnv("SMTP_USER", "");
    vi.stubEnv("SMTP_PASS", "");
    vi.stubEnv("MAIL_USERNAME", "sender@gmail.com");
    vi.stubEnv("MAIL_PASSWORD", "app-pass-123");
    vi.stubEnv("MAIL_FROM_ADDRESS", "noreply@gmail.com");
    expect(isEmailConfigured()).toBe(true);

    sendSmtpMail.mockResolvedValueOnce(undefined);
    expect(await sendEmail(mail)).toBe(true);
    expect(sendSmtpMail).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      user: "sender@gmail.com",
      pass: "app-pass-123",
      from: "SEPHÉLIA Orthodox Events <noreply@gmail.com>",
      ...mail,
      html: undefined,
      replyTo: undefined,
    });
  });

  it("sends via Gmail / SMTP when SMTP_USER and SMTP_PASS are configured", async () => {
    vi.stubEnv("SMTP_USER", "sephelia@gmail.com");
    vi.stubEnv("SMTP_PASS", "abcd efgh ijkl mnop");
    expect(isEmailConfigured()).toBe(true);

    sendSmtpMail.mockResolvedValueOnce(undefined);
    expect(await sendEmail(mail)).toBe(true);
    expect(sendSmtpMail).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      user: "sephelia@gmail.com",
      pass: "abcd efgh ijkl mnop",
      from: "SEPHÉLIA Orthodox Events <sephelia@gmail.com>",
      ...mail,
      html: undefined,
      replyTo: undefined,
    });

    sendSmtpMail.mockRejectedValueOnce(new Error("smtp auth failed"));
    expect(await sendEmail(mail)).toBe(false);
  });

  it("uses Resend when SMTP is not set and reports real failures", async () => {
    vi.stubEnv("SMTP_USER", "");
    vi.stubEnv("SMTP_PASS", "");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_FROM_EMAIL", "events@example.com");
    send.mockResolvedValueOnce({ data: { id: "1" }, error: null });
    expect(await sendEmail(mail)).toBe(true);
    expect(send).toHaveBeenCalledWith({ from: "events@example.com", ...mail });

    send.mockResolvedValueOnce({ data: null, error: { message: "no" } });
    expect(await sendEmail(mail)).toBe(false);
    send.mockRejectedValueOnce(new Error("network"));
    expect(await sendEmail(mail)).toBe(false);
  });
});

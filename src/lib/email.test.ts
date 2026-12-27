// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

import { sendEmail } from "./email";

const mail = { to: "guest@example.com", subject: "Hello", text: "Text" };

describe("sendEmail", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    send.mockReset();
  });

  it("reports false when email is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await sendEmail(mail)).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("uses the verified sender and reports real failures", async () => {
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

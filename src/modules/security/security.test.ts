import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { verifySameOrigin } from "@/lib/csrf";
import { getRateLimiter } from "@/lib/rate-limiter";
import { applySecurityHeaders, buildCspHeader } from "@/lib/security-headers";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";
import { validateAndPrepareUpload } from "@/modules/media/validation";

const mockGetAdminUser = vi.fn();
const mockGetToken = vi.fn();
const mockInvitationFindFirst = vi.fn();

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "198.51.100.1" }),
}));

vi.mock("next-intl/middleware", () => ({
  default: () => () => new Response("ok"),
}));

vi.mock("@/modules/inquiries/spam", () => ({
  hashClientIp: () => "hashed-ip-sec",
  checkInquiryRateLimit: () => ({ allowed: true }),
  isSpamSubmission: () => false,
  verifyTurnstileToken: async () => true,
}));

vi.mock("next-auth/jwt", () => ({
  getToken: (...args: unknown[]) => mockGetToken(...args),
}));

vi.mock("@/modules/auth/guard", async () => {
  const { can } = await import("@/modules/auth/permissions");
  return {
    getAdminUser: () => mockGetAdminUser(),
    hasDbPermission: async (
      user: { id?: string; role?: string; isActive?: boolean },
      mod: string,
      act: string
    ) => can(user, act as never, mod as never),
    requireApiPermission: async (mod: string, act: string) => {
      const user = await mockGetAdminUser();
      if (!user) {
        return {
          ok: false,
          response: new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
          }),
        };
      }
      if (
        user.mustChangePassword ||
        !can(user, act.toLowerCase() as never, mod as never)
      ) {
        return {
          ok: false,
          response: new Response(JSON.stringify({ error: "Forbidden" }), {
            status: 403,
          }),
        };
      }
      return { ok: true, user };
    },
  };
});

vi.mock("@/lib/db", () => ({
  db: {
    siteSetting: {
      findUnique: async () => null,
    },
    invitation: {
      findFirst: (...args: unknown[]) => mockInvitationFindFirst(...args),
      findUnique: async () => null,
    },
  },
}));

describe("Security headers & CSP", () => {
  it("builds strict nonce-based CSP and applies required security headers", () => {
    const csp = buildCspHeader("test-nonce-123", false);
    expect(csp).toContain("'nonce-test-nonce-123'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("https://challenges.cloudflare.com");
    expect(csp).toContain("https://www.googletagmanager.com");
    expect(csp).not.toContain("'unsafe-eval'");

    const headers = new Headers();
    applySecurityHeaders(headers, { nonce: "test-nonce-123", isDev: false });
    expect(headers.get("Strict-Transport-Security")).toContain("max-age=");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
  });
});

describe("CSRF & XSS protection", () => {
  it("rejects cross-origin POST requests and allows same-origin", () => {
    const badReq = new NextRequest(
      "https://sephelia.com/api/invitations/order-upload",
      {
        method: "POST",
        headers: {
          host: "sephelia.com",
          origin: "https://evil.example",
        },
      }
    );
    expect(verifySameOrigin(badReq)).toBe(false);

    const goodReq = new NextRequest(
      "https://sephelia.com/api/invitations/order-upload",
      {
        method: "POST",
        headers: {
          host: "sephelia.com",
          origin: "https://sephelia.com",
        },
      }
    );
    expect(verifySameOrigin(goodReq)).toBe(true);
  });

  it("neutralizes script injection and event handlers in rich text", () => {
    const dirty = `<p>Welcome</p><script>alert('xss')</script><img src="x" onerror="fetch('https://evil.test')" /><a href="javascript:alert(1)">Click</a>`;
    const clean = sanitizeRichTextHtml(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<p>Welcome</p>");
  });
});

describe("Rate limiter", () => {
  it("blocks requests once threshold is exceeded", async () => {
    const limiter = getRateLimiter();
    const key = `sec-test-${Date.now()}`;
    expect((await limiter.check(key, 2, 60_000)).allowed).toBe(true);
    expect((await limiter.check(key, 2, 60_000)).allowed).toBe(true);
    expect((await limiter.check(key, 2, 60_000)).allowed).toBe(false);
  });
});

describe("Auth bypass, IDOR, and upload abuse", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.AUTH_SECRET = "test-secret-for-vitest-32chars-long";
  });

  it("blocks unauthenticated and unauthorized roles in admin proxy", async () => {
    const { default: proxy } = await import("@/proxy");

    mockGetToken.mockResolvedValueOnce(null);
    const unauthRes = await proxy(
      new NextRequest("http://localhost:3000/admin/users")
    );
    expect(unauthRes.status).toBe(307);
    expect(unauthRes.headers.get("location")).toContain("/admin/login");

    mockGetToken.mockResolvedValueOnce({
      id: "u2",
      role: "CONTENT_ADMIN",
      isActive: true,
      mustChangePassword: false,
    });
    const forbiddenRes = await proxy(
      new NextRequest("http://localhost:3000/admin/users")
    );
    expect(forbiddenRes.status).toBe(403);
  });

  it("prevents IDOR on RSVP export and unpublished invitations", async () => {
    mockGetAdminUser.mockResolvedValue({
      id: "u_port",
      role: "PORTFOLIO_MANAGER",
      mustChangePassword: false,
    });

    const { GET: exportRsvps } =
      await import("@/app/api/admin/invitations/[id]/rsvps/export/route");
    const res = await exportRsvps(
      new NextRequest(
        "http://localhost:3000/api/admin/invitations/inv_1/rsvps/export"
      ),
      { params: Promise.resolve({ id: "inv_1" }) }
    );
    expect(res.status).toBe(403);

    mockInvitationFindFirst.mockResolvedValue(null);
    const { submitRsvpAction } =
      await import("@/modules/invitations/rsvp-actions");
    const rsvpRes = await submitRsvpAction({
      invitationId: "draft_inv_999",
      guestName: "Attacker",
      attending: "YES",
      partySize: 1,
      formStartedAt: Date.now() - 5000,
    });
    expect(rsvpRes.ok).toBe(false);
  });

  it("rejects SVG uploads, spoofed magic bytes, and cross-origin upload POSTs", async () => {
    await expect(
      validateAndPrepareUpload({
        originalName: "evil.svg",
        declaredMime: "image/svg+xml",
        buffer: Buffer.from("<svg onload=alert(1)></svg>"),
      })
    ).rejects.toThrow();

    await expect(
      validateAndPrepareUpload({
        originalName: "fake.jpg",
        declaredMime: "image/jpeg",
        buffer: Buffer.from("not-a-real-jpeg-file-payload"),
      })
    ).rejects.toThrow();

    const { POST: orderUpload } =
      await import("@/app/api/invitations/order-upload/route");
    const csrfRes = await orderUpload(
      new NextRequest("https://sephelia.com/api/invitations/order-upload", {
        method: "POST",
        headers: {
          host: "sephelia.com",
          origin: "https://attacker.example",
        },
      })
    );
    expect(csrfRes.status).toBe(403);
  });
});

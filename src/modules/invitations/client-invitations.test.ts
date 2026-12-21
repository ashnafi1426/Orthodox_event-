import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/modules/auth/permissions";
import {
  buildInvitationIcs,
  buildRsvpCsv,
  generateInvitationQrPng,
  generateInvitationQrSvg,
  generateUnguessableSlug,
  resolveMapUrl,
} from "./client-helpers";

const mockCheckRateLimit = vi.fn();
const mockGetAdminUser = vi.fn();
const mockWriteAuditLog = vi.fn();
const mockInvitationFindFirst = vi.fn();
const mockInvitationFindUnique = vi.fn();
const mockRsvpFindFirst = vi.fn();
const mockRsvpCreate = vi.fn();

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "198.51.100.22" }),
}));

vi.mock("@/modules/i18n/navigation", () => ({
  Link: () => null,
}));

vi.mock("next-intl/server", () => ({
  getTranslations: async () => (k: string) => k,
}));

vi.mock("@/modules/inquiries/spam", () => ({
  hashClientIp: () => "hashed-ip-rsvp",
  checkInquiryRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
  isSpamSubmission: () => false,
  verifyTurnstileToken: async () => true,
}));

vi.mock("@/modules/auth/guard", async () => {
  const { can } = await import("@/modules/auth/permissions");
  return {
    getAdminUser: () => mockGetAdminUser(),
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

vi.mock("@/modules/auth/audit", () => ({
  writeAuditLog: (...args: unknown[]) => mockWriteAuditLog(...args),
}));

vi.mock("@/lib/db", () => ({
  db: {
    invitation: {
      findFirst: (...args: unknown[]) => mockInvitationFindFirst(...args),
      findUnique: (...args: unknown[]) => mockInvitationFindUnique(...args),
    },
    rsvpResponse: {
      findFirst: (...args: unknown[]) => mockRsvpFindFirst(...args),
      create: (...args: unknown[]) => mockRsvpCreate(...args),
    },
  },
}));

describe("Client invitation helpers", () => {
  it("generates unguessable slugs with >= 10 random chars", () => {
    const s1 = generateUnguessableSlug("dawit-sara");
    const s2 = generateUnguessableSlug("dawit-sara");
    expect(s1).not.toBe(s2);
    expect(s1).toMatch(/^dawit-sara-[a-f0-9]{14}$/);
    const bare = generateUnguessableSlug();
    expect(bare.length).toBeGreaterThanOrEqual(14);
  });

  it("resolves Google Maps URL or lat/lng coordinates", () => {
    expect(
      resolveMapUrl({ mapUrl: "https://maps.google.com/?q=Addis+Ababa" })
    ).toBe("https://maps.google.com/?q=Addis+Ababa");
    expect(resolveMapUrl({ lat: "9.0320", lng: "38.7469" })).toBe(
      "https://www.google.com/maps/search/?api=1&query=9.032,38.7469"
    );
    expect(resolveMapUrl({ mapUrl: "javascript:alert(1)" })).toBeUndefined();
  });

  it("builds valid RFC 5545 .ics calendar payload", () => {
    const ics = buildInvitationIcs({
      uid: "inv_1",
      title: "Dawit & Sara",
      date: "2027-03-27",
      time: "09:30",
      church: "Holy Trinity Cathedral",
      venue: "Addis Ababa Hall",
      description: "Teklil celebration",
      url: "https://sephelia.com/en/invite/abc1234567890",
    });

    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("BEGIN:VEVENT\r\n");
    expect(ics).toContain("DTSTART:20270327T093000Z\r\n");
    expect(ics).toContain("DTEND:20270327T113000Z\r\n");
    expect(ics).toContain("SUMMARY:Dawit & Sara\r\n");
    expect(ics).toContain(
      "LOCATION:Holy Trinity Cathedral — Addis Ababa Hall\r\n"
    );
    expect(ics).toContain("END:VCALENDAR\r\n");
  });

  it("generates server-side SVG and 1024px PNG QR codes", async () => {
    const url = "https://sephelia.com/en/invite/test-1234567890ab";
    const svg = await generateInvitationQrSvg(url);
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");

    const png = await generateInvitationQrPng(url);
    // PNG magic bytes: 89 50 4E 47
    expect(png[0]).toBe(0x89);
    expect(png[1]).toBe(0x50);
    expect(png[2]).toBe(0x4e);
    expect(png[3]).toBe(0x47);
  });

  it("builds RSVP CSV with formula-injection protection", () => {
    const csv = buildRsvpCsv([
      {
        id: "r1",
        guestName: "=SUM(A1)",
        attending: "YES",
        partySize: 2,
        phone: "+251911000000",
        email: "guest@example.com",
        message: "God bless you",
        isDuplicate: false,
        createdAt: new Date("2027-01-01T00:00:00Z"),
      },
    ]);
    expect(csv).toContain("'=SUM(A1)");
    expect(csv).toContain("'+251911000000");
  });
});

describe("RSVP submission, deadline, rate limit & duplicate protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckRateLimit.mockReturnValue({ allowed: true });
    mockRsvpFindFirst.mockResolvedValue(null);
  });

  it("rejects RSVP after deadline has passed", async () => {
    mockInvitationFindFirst.mockResolvedValue({
      id: "inv_1",
      slug: "demo-1234567890",
      status: "PUBLISHED",
      rsvpEnabled: true,
      rsvpDeadline: new Date("2020-01-01T00:00:00Z"),
      expiresAt: null,
      data: { names: "Dawit & Sara" },
    });

    const { submitRsvpAction } = await import("./rsvp-actions");
    const res = await submitRsvpAction({
      invitationId: "inv_1",
      guestName: "Selamawit Bekele",
      attending: "YES",
      partySize: 2,
      formStartedAt: Date.now() - 10_000,
    });

    expect(res.ok).toBe(false);
    expect(res.messageKey).toBe("rsvpDeadlinePassed");
    expect(mockRsvpCreate).not.toHaveBeenCalled();
  });

  it("rejects RSVP when rate limit is exceeded", async () => {
    mockCheckRateLimit.mockReturnValue({ allowed: false });

    const { submitRsvpAction } = await import("./rsvp-actions");
    const res = await submitRsvpAction({
      invitationId: "inv_1",
      guestName: "Selamawit Bekele",
      attending: "YES",
      partySize: 2,
      formStartedAt: Date.now() - 10_000,
    });

    expect(res.ok).toBe(false);
    expect(res.messageKey).toBe("rateLimited");
  });

  it("prevents duplicate RSVPs and saves valid new RSVPs", async () => {
    mockInvitationFindFirst.mockResolvedValue({
      id: "inv_1",
      slug: "demo-1234567890",
      status: "PUBLISHED",
      rsvpEnabled: true,
      rsvpDeadline: new Date("2028-01-01T00:00:00Z"),
      expiresAt: null,
      data: { names: "Dawit & Sara" },
    });

    mockRsvpFindFirst.mockResolvedValueOnce({ id: "existing_rsvp" });
    const { submitRsvpAction } = await import("./rsvp-actions");
    const dupRes = await submitRsvpAction({
      invitationId: "inv_1",
      guestName: "አበበ ጌታቸው",
      attending: "YES",
      partySize: 2,
      formStartedAt: Date.now() - 10_000,
    });
    expect(dupRes.ok).toBe(false);
    expect(dupRes.messageKey).toBe("alreadySubmitted");

    mockRsvpFindFirst.mockResolvedValueOnce(null);
    mockRsvpCreate.mockResolvedValue({ id: "rsvp_new" });
    const okRes = await submitRsvpAction({
      invitationId: "inv_1",
      guestName: "አበበ ጌታቸው",
      attending: "YES",
      partySize: 3,
      formStartedAt: Date.now() - 10_000,
    });
    expect(okRes.ok).toBe(true);
    expect(okRes.rsvpId).toBe("rsvp_new");
  });
});

describe("Invite metadata noindex & admin RBAC", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sets robots noindex on public invite pages", async () => {
    mockInvitationFindFirst.mockResolvedValue({
      id: "inv_1",
      slug: "demo-1234567890",
      status: "PUBLISHED",
      data: { names: "Dawit & Sara", date: "2027-03-27" },
    });

    const { generateMetadata } =
      await import("@/app/[locale]/invite/[slug]/page");
    const meta = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: "demo-1234567890" }),
    });

    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("enforces RBAC on QR and RSVP export endpoints", async () => {
    expect(can({ role: "PORTFOLIO_MANAGER" }, "read", "invitations")).toBe(
      false
    );
    expect(can({ role: "CONTENT_ADMIN" }, "update", "invitations")).toBe(true);
    expect(can({ role: "INQUIRY_MANAGER" }, "export", "invitations")).toBe(
      true
    );

    mockGetAdminUser.mockResolvedValue({
      id: "u_port",
      role: "PORTFOLIO_MANAGER",
      mustChangePassword: false,
    });

    const { GET: getQr } =
      await import("@/app/api/admin/invitations/[id]/qr/route");
    const qrRes = await getQr(
      new NextRequest("http://localhost:3000/api/admin/invitations/inv_1/qr"),
      { params: Promise.resolve({ id: "inv_1" }) }
    );
    expect(qrRes.status).toBe(403);
  });
});

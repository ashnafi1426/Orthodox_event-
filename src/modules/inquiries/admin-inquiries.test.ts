import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/modules/auth/permissions";
import {
  buildInquiriesCsv,
  getAllowedNextStatuses,
  isValidStatusTransition,
} from "./workflow";

const mockRequireAdminAction = vi.fn();
const mockGetAdminUser = vi.fn();
const mockWriteAuditLog = vi.fn();

const mockInquiryFindUnique = vi.fn();
const mockInquiryFindMany = vi.fn();
const mockInquiryUpdate = vi.fn();
const mockInquiryStatusHistoryCreate = vi.fn();
const mockInquiryNoteCreate = vi.fn();
const mockTransaction = vi.fn();
const mockInquiryNoteDeleteMany = vi.fn();
const mockHistoryUpdateMany = vi.fn();
const mockListStaff = vi.fn();
const mockSendEmail = vi.fn();
const mockEmailConfigured = vi.fn();

vi.mock("@/lib/email", () => ({
  sendEmail: (...args: unknown[]) => mockSendEmail(...args),
  isEmailConfigured: () => mockEmailConfigured(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/modules/auth/guard", () => ({
  requireAdminAction: (...args: unknown[]) => mockRequireAdminAction(...args),
  getAdminUser: () => mockGetAdminUser(),
  listStaffWhoCan: (...args: unknown[]) => mockListStaff(...args),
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
}));

vi.mock("@/modules/auth/audit", () => ({
  writeAuditLog: (...args: unknown[]) => mockWriteAuditLog(...args),
}));

vi.mock("@/lib/db", () => ({
  db: {
    inquiry: {
      findUnique: (...args: unknown[]) => mockInquiryFindUnique(...args),
      findMany: (...args: unknown[]) => mockInquiryFindMany(...args),
      update: (...args: unknown[]) => mockInquiryUpdate(...args),
    },
    inquiryStatusHistory: {
      create: (...args: unknown[]) => mockInquiryStatusHistoryCreate(...args),
      updateMany: (...args: unknown[]) => mockHistoryUpdateMany(...args),
    },
    inquiryNote: {
      create: (...args: unknown[]) => mockInquiryNoteCreate(...args),
      deleteMany: (...args: unknown[]) => mockInquiryNoteDeleteMany(...args),
    },
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

describe("inquiry status workflow", () => {
  it("allows only valid status transitions", () => {
    expect(isValidStatusTransition("NEW", "CONTACTED")).toBe(true);
    expect(isValidStatusTransition("NEW", "CONSULTATION_SCHEDULED")).toBe(true);
    expect(isValidStatusTransition("NEW", "COMPLETED")).toBe(false);
    expect(isValidStatusTransition("COMPLETED", "NEW")).toBe(false);
    expect(isValidStatusTransition("NEW", "NEW")).toBe(false);
    expect(getAllowedNextStatuses("PROPOSAL_SENT")).toEqual([
      "CONFIRMED",
      "CANCELLED",
      "CONSULTATION_SCHEDULED",
    ]);
    // One step back corrects a mistake.
    expect(isValidStatusTransition("COMPLETED", "CONFIRMED")).toBe(true);
  });
});

describe("buildInquiriesCsv", () => {
  it("includes UTF-8 BOM, headers, and escapes formula injection and commas", () => {
    const csv = buildInquiriesCsv([
      {
        id: "inq_1",
        type: "WEDDING",
        status: "NEW",
        fullName: "አበበ ጌታቸው",
        email: "abebe@example.com",
        phone: "+251911000000",
        eventType: "Orthodox Wedding",
        eventDate: new Date("2026-05-10T00:00:00.000Z"),
        eventLocation: null,
        preferredVenue: "Addis Ababa, Ethiopia",
        guestCountRange: "200–400",
        budgetRange: "Prefer to discuss",
        ceremonyType: "Teklil",
        services: ["planning", "church"],
        message: "Hello",
        assignedTo: { name: "Hana" },
        locale: "am",
        createdAt: new Date("2026-04-01T10:00:00.000Z"),
      },
      {
        id: "inq_2",
        type: "GENERAL",
        status: "CONTACTED",
        fullName: "=cmd|' /C calc'!A0",
        email: "test@example.com",
        phone: "0911223344",
        eventType: "Baptism",
        eventDate: null,
        eventLocation: "Bole",
        preferredVenue: null,
        guestCountRange: null,
        budgetRange: null,
        ceremonyType: null,
        services: [],
        message: null,
        locale: "en",
        createdAt: new Date("2026-04-02T12:00:00.000Z"),
      },
    ]);

    expect(csv.startsWith("\uFEFFID,Type,Status")).toBe(true);
    expect(csv).toContain("አበበ ጌታቸው");
    expect(csv).toContain('"Addis Ababa, Ethiopia"');
    expect(csv).toContain("'=cmd|' /C calc'!A0");
    expect(csv).toContain("'+251911000000");
    expect(csv).toContain("Teklil,planning; church,Hello,Hana");
  });
});

describe("inquiry role access", () => {
  it("permits INQUIRY_MANAGER and SUPER_ADMIN, denies CONTENT_ADMIN and PORTFOLIO_MANAGER", () => {
    expect(can({ role: "INQUIRY_MANAGER" }, "read", "inquiries")).toBe(true);
    expect(can({ role: "INQUIRY_MANAGER" }, "export", "inquiries")).toBe(true);
    expect(can({ role: "SUPER_ADMIN" }, "delete", "inquiries")).toBe(true);
    expect(can({ role: "CONTENT_ADMIN" }, "read", "inquiries")).toBe(false);
    expect(can({ role: "PORTFOLIO_MANAGER" }, "export", "inquiries")).toBe(
      false
    );
  });
});

describe("inquiry admin actions and export", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockResolvedValue([]);
  });

  it("rejects invalid status transitions", async () => {
    mockRequireAdminAction.mockResolvedValue({
      id: "admin_1",
      role: "INQUIRY_MANAGER",
    });
    mockInquiryFindUnique.mockResolvedValue({
      id: "inq_1",
      status: "NEW",
      deletedAt: null,
    });

    const { updateInquiryStatusAction } = await import("./admin-actions");
    const result = await updateInquiryStatusAction({
      inquiryId: "inq_1",
      toStatus: "COMPLETED",
    });

    expect(result.ok).toBe(false);
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("creates internal notes and logs audit entry", async () => {
    mockRequireAdminAction.mockResolvedValue({
      id: "admin_1",
      role: "INQUIRY_MANAGER",
    });
    mockInquiryFindUnique.mockResolvedValue({
      id: "inq_1",
      deletedAt: null,
    });

    const { addInquiryNoteAction } = await import("./admin-actions");
    const result = await addInquiryNoteAction({
      inquiryId: "inq_1",
      body: "Called client; consultation scheduled for Friday.",
    });

    expect(result.ok).toBe(true);
    expect(mockInquiryNoteCreate).toHaveBeenCalledWith({
      data: {
        inquiryId: "inq_1",
        authorId: "admin_1",
        body: "Called client; consultation scheduled for Friday.",
      },
    });
    expect(mockWriteAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "INQUIRY_NOTE_ADDED",
        entity: "Inquiry",
        entityId: "inq_1",
      })
    );
  });

  it("anonymizes inquiry PII and writes audit log", async () => {
    mockRequireAdminAction.mockResolvedValue({
      id: "admin_1",
      role: "SUPER_ADMIN",
    });
    mockInquiryFindUnique.mockResolvedValue({
      id: "inq_1",
      deletedAt: null,
    });

    const { anonymizeInquiryAction } = await import("./admin-actions");
    const result = await anonymizeInquiryAction("inq_1");

    expect(result.ok).toBe(true);
    expect(mockInquiryUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "inq_1" },
        data: expect.objectContaining({
          fullName: "Anonymized",
          email: "anonymized-inq_1@redacted.local",
          phone: "REDACTED",
        }),
      })
    );
    expect(mockWriteAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "INQUIRY_ANONYMIZED",
        entityId: "inq_1",
      })
    );
    // Notes repeat client details, so they are removed in the same transaction.
    expect(mockInquiryNoteDeleteMany).toHaveBeenCalledWith({
      where: { inquiryId: "inq_1" },
    });
    expect(mockHistoryUpdateMany).toHaveBeenCalledWith({
      where: { inquiryId: "inq_1" },
      data: { note: null },
    });
  });

  it("assigns only to staff whose role can open inquiries", async () => {
    mockRequireAdminAction.mockResolvedValue({ id: "admin_1" });
    mockInquiryFindUnique.mockResolvedValue({ id: "inq_1", deletedAt: null });
    mockListStaff.mockResolvedValue([{ id: "staff_ok", name: "A", role: "X" }]);
    const { assignInquiryAction } = await import("./admin-actions");

    expect((await assignInquiryAction("inq_1", "portfolio_user")).ok).toBe(
      false
    );
    expect(mockInquiryUpdate).not.toHaveBeenCalled();
    expect((await assignInquiryAction("inq_1", "staff_ok")).ok).toBe(true);
    expect((await assignInquiryAction("inq_1", null)).ok).toBe(true);
  });

  it("saves a reply only when the email was really sent", async () => {
    mockRequireAdminAction.mockResolvedValue({ id: "admin_1" });
    mockInquiryFindUnique.mockResolvedValue({
      id: "inq_1",
      email: "client@example.com",
      deletedAt: null,
    });
    const { sendInquiryReplyAction } = await import("./admin-actions");
    const reply = { inquiryId: "inq_1", subject: "Hello", body: "Welcome" };

    mockEmailConfigured.mockReturnValue(false);
    expect((await sendInquiryReplyAction(reply)).ok).toBe(false);
    expect(mockSendEmail).not.toHaveBeenCalled();

    mockEmailConfigured.mockReturnValue(true);
    mockSendEmail.mockResolvedValueOnce(false);
    expect((await sendInquiryReplyAction(reply)).ok).toBe(false);
    expect(mockInquiryNoteCreate).not.toHaveBeenCalled();

    mockSendEmail.mockResolvedValueOnce(true);
    expect((await sendInquiryReplyAction(reply)).ok).toBe(true);
    expect(mockSendEmail).toHaveBeenLastCalledWith(
      expect.objectContaining({ to: "client@example.com", text: "Welcome" })
    );
    expect(mockInquiryNoteCreate).toHaveBeenCalledTimes(1);
  });

  it("blocks CSV export for unauthorized roles and exports filtered rows for INQUIRY_MANAGER", async () => {
    const { GET } = await import("@/app/api/admin/inquiries/export/route");

    mockGetAdminUser.mockResolvedValue({
      id: "admin_2",
      role: "CONTENT_ADMIN",
      mustChangePassword: false,
    });
    const forbiddenRes = await GET(
      new NextRequest("http://localhost:3000/api/admin/inquiries/export")
    );
    expect(forbiddenRes.status).toBe(403);

    mockGetAdminUser.mockResolvedValue({
      id: "admin_1",
      role: "INQUIRY_MANAGER",
      mustChangePassword: false,
    });
    mockInquiryFindMany.mockResolvedValue([
      {
        id: "inq_10",
        type: "GENERAL",
        status: "NEW",
        fullName: "Dawit Tesfaye",
        email: "dawit@example.com",
        phone: "+251911123456",
        eventType: "Baptism",
        eventDate: null,
        eventLocation: "Addis Ababa",
        preferredVenue: null,
        guestCountRange: "50-100",
        budgetRange: "Prefer to discuss",
        ceremonyType: null,
        services: [],
        message: null,
        assignedTo: null,
        locale: "en",
        createdAt: new Date("2026-04-05T08:00:00.000Z"),
      },
    ]);

    const okRes = await GET(
      new NextRequest(
        "http://localhost:3000/api/admin/inquiries/export?status=NEW"
      )
    );
    expect(okRes.status).toBe(200);
    const body = await okRes.text();
    expect(body).toContain("Dawit Tesfaye");
    expect(mockWriteAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "INQUIRY_EXPORTED",
      })
    );
  });
});

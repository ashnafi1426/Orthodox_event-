import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminRole } from "@/generated/prisma/client";

const mockAuthState = vi.hoisted(() => ({
  user: null as null | {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    roleId: string | null;
    isActive: boolean;
    mustChangePassword: boolean;
    totpEnabled: boolean;
  },
}));

const mockDb = vi.hoisted(() => ({
  adminUser: {
    findUnique: vi.fn(),
    count: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  role: {
    findUnique: vi.fn(),
  },
  rolePermission: {
    findFirst: vi.fn(),
  },
  inquiry: {
    findMany: vi.fn(),
  },
  invitation: {
    findUnique: vi.fn(),
  },
  auditLog: {
    create: vi.fn(),
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

vi.mock("./auth", () => ({
  auth: vi.fn(async () =>
    mockAuthState.user ? { user: { id: mockAuthState.user.id } } : null
  ),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("@/modules/media/storage", () => ({
  getStorageProvider: () => ({
    signedUploadParams: vi.fn(async () => ({
      provider: "local",
      folder: "sephelia/gallery",
    })),
    upload: vi.fn(async () => ({
      provider: "local",
      publicId: "pub-1",
      url: "/uploads/test.jpg",
    })),
    delete: vi.fn(),
  }),
}));

import { GET as exportInquiriesGet } from "@/app/api/admin/inquiries/export/route";
import { GET as invitationQrGet } from "@/app/api/admin/invitations/[id]/qr/route";
import { GET as exportRsvpsGet } from "@/app/api/admin/invitations/[id]/rsvps/export/route";
import { POST as mediaSignPost } from "@/app/api/admin/media/sign/route";
import { POST as mediaUploadPost } from "@/app/api/admin/media/upload/route";
import { requirePermission } from "./guard";
import { needsPasswordRehash } from "./password";
import {
  deleteAdminUserAction,
  toggleAdminUserStatusAction,
  updateAdminUserRoleAction,
} from "./users-actions";

function setActor(role: AdminRole | null, mustChangePassword = false) {
  if (!role) {
    mockAuthState.user = null;
    mockDb.adminUser.findUnique.mockResolvedValue(null);
    return;
  }
  const actor = {
    id: `user-${role}`,
    email: `${role.toLowerCase()}@sephelia-dev.local`,
    name: role,
    role,
    roleId: `role-${role}`,
    isActive: true,
    mustChangePassword,
    totpEnabled: false,
  };
  mockAuthState.user = actor;
  mockDb.adminUser.findUnique.mockResolvedValue(actor);
}

describe("Admin API routes RBAC matrix across all 4 roles", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Simulate unseeded rolePermission table so static matrix fallback applies
    mockDb.rolePermission.findFirst.mockResolvedValue(null);
    mockDb.inquiry.findMany.mockResolvedValue([]);
    mockDb.invitation.findUnique.mockResolvedValue({
      id: "inv-1",
      slug: "demo-invite-123456",
      locale: "en",
      deletedAt: null,
      guestListConfig: {},
      rsvps: [],
    });
  });

  it("returns 401 for unauthenticated requests on every admin API route", async () => {
    setActor(null);
    const reqGet = new NextRequest(
      "http://localhost:3000/api/admin/inquiries/export"
    );
    const reqPost = new NextRequest(
      "http://localhost:3000/api/admin/media/sign",
      {
        method: "POST",
        headers: { origin: "http://localhost:3000", host: "localhost:3000" },
        body: JSON.stringify({}),
      }
    );

    expect((await exportInquiriesGet(reqGet)).status).toBe(401);
    expect(
      (
        await invitationQrGet(reqGet, {
          params: Promise.resolve({ id: "inv-1" }),
        })
      ).status
    ).toBe(401);
    expect(
      (
        await exportRsvpsGet(reqGet, {
          params: Promise.resolve({ id: "inv-1" }),
        })
      ).status
    ).toBe(401);
    expect((await mediaSignPost(reqPost)).status).toBe(401);
  });

  it("returns 403 when mustChangePassword is true even for SUPER_ADMIN", async () => {
    setActor("SUPER_ADMIN", true);
    const reqPost = new NextRequest(
      "http://localhost:3000/api/admin/media/sign",
      {
        method: "POST",
        headers: { origin: "http://localhost:3000", host: "localhost:3000" },
        body: JSON.stringify({}),
      }
    );
    expect((await mediaSignPost(reqPost)).status).toBe(403);
  });

  const routeCases: Array<{
    role: AdminRole;
    inquiriesExport: number;
    invitationQr: number;
    rsvpExport: number;
    mediaSign: number;
  }> = [
    {
      role: "SUPER_ADMIN",
      inquiriesExport: 200,
      invitationQr: 200,
      rsvpExport: 200,
      mediaSign: 200,
    },
    {
      role: "CONTENT_ADMIN",
      inquiriesExport: 403,
      invitationQr: 200,
      rsvpExport: 200,
      mediaSign: 200,
    },
    {
      role: "PORTFOLIO_MANAGER",
      inquiriesExport: 403,
      invitationQr: 403,
      rsvpExport: 403,
      mediaSign: 200,
    },
    {
      role: "INQUIRY_MANAGER",
      inquiriesExport: 200,
      invitationQr: 200,
      rsvpExport: 200,
      mediaSign: 403,
    },
  ];

  for (const tc of routeCases) {
    it(`enforces exact permissions for ${tc.role} across all admin API routes`, async () => {
      setActor(tc.role);

      const inquiriesRes = await exportInquiriesGet(
        new NextRequest("http://localhost:3000/api/admin/inquiries/export")
      );
      expect(inquiriesRes.status).toBe(tc.inquiriesExport);

      const qrRes = await invitationQrGet(
        new NextRequest("http://localhost:3000/api/admin/invitations/inv-1/qr"),
        { params: Promise.resolve({ id: "inv-1" }) }
      );
      expect(qrRes.status).toBe(tc.invitationQr);

      const rsvpRes = await exportRsvpsGet(
        new NextRequest(
          "http://localhost:3000/api/admin/invitations/inv-1/rsvps/export"
        ),
        { params: Promise.resolve({ id: "inv-1" }) }
      );
      expect(rsvpRes.status).toBe(tc.rsvpExport);

      const signRes = await mediaSignPost(
        new NextRequest("http://localhost:3000/api/admin/media/sign", {
          method: "POST",
          headers: { origin: "http://localhost:3000", host: "localhost:3000" },
          body: JSON.stringify({ resourceType: "image" }),
        })
      );
      expect(signRes.status).toBe(tc.mediaSign);

      const fd = new FormData();
      const uploadRes = await mediaUploadPost(
        new NextRequest("http://localhost:3000/api/admin/media/upload", {
          method: "POST",
          headers: { origin: "http://localhost:3000", host: "localhost:3000" },
          body: fd,
        })
      );
      // 400 = allowed past RBAC (missing file), 403 = forbidden
      expect(uploadRes.status).toBe(tc.mediaSign === 200 ? 400 : 403);
    });
  }
});

describe("requirePermission & user protection invariants", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDb.rolePermission.findFirst.mockResolvedValue(null);
  });

  it("throws FORBIDDEN when role lacks module/action", async () => {
    setActor("CONTENT_ADMIN");
    await expect(requirePermission("users", "READ")).rejects.toThrow(
      "FORBIDDEN"
    );
    await expect(requirePermission("pages", "PUBLISH")).resolves.toMatchObject({
      role: "CONTENT_ADMIN",
    });
  });

  it("prevents anyone from changing their own role", async () => {
    setActor("SUPER_ADMIN");
    const res = await updateAdminUserRoleAction(
      "user-SUPER_ADMIN",
      "SUPER_ADMIN"
    );
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/own role/i);
  });

  it("prevents demoting, deactivating, or deleting the last active SUPER_ADMIN", async () => {
    setActor("SUPER_ADMIN");
    const targetSuperAdmin = {
      id: "other-super-admin",
      email: "other@sephelia-dev.local",
      name: "Other Super",
      role: "SUPER_ADMIN" as const,
      roleId: "role-SUPER_ADMIN",
      isActive: true,
      mustChangePassword: false,
      totpEnabled: false,
    };
    mockDb.adminUser.findUnique
      .mockResolvedValueOnce(mockAuthState.user) // getAdminUser
      .mockResolvedValueOnce(targetSuperAdmin); // target lookup
    mockDb.adminUser.count.mockResolvedValue(1);

    const demote = await updateAdminUserRoleAction(
      "other-super-admin",
      "CONTENT_ADMIN"
    );
    expect(demote.ok).toBe(false);
    expect(demote.message).toMatch(/last active Super Admin/i);

    mockDb.adminUser.findUnique
      .mockResolvedValueOnce(mockAuthState.user)
      .mockResolvedValueOnce(targetSuperAdmin);
    const deactivate = await toggleAdminUserStatusAction(
      "other-super-admin",
      false
    );
    expect(deactivate.ok).toBe(false);
    expect(deactivate.message).toMatch(/last active Super Admin/i);

    mockDb.adminUser.findUnique
      .mockResolvedValueOnce(mockAuthState.user)
      .mockResolvedValueOnce(targetSuperAdmin);
    const del = await deleteAdminUserAction("other-super-admin");
    expect(del.ok).toBe(false);
    expect(del.message).toMatch(/last active Super Admin/i);
  });

  it("detects weak bcrypt hashes requiring rehash on login", () => {
    expect(
      needsPasswordRehash("$2b$10$abcdefghijklmnopqrstuv1234567890123456789012")
    ).toBe(true);
    expect(
      needsPasswordRehash("$2b$12$abcdefghijklmnopqrstuv1234567890123456789012")
    ).toBe(false);
  });
});

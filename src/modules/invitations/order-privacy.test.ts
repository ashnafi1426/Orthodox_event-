import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  orderFind: vi.fn(),
  orderUpdate: vi.fn(),
  invitationCreate: vi.fn(),
  invitationUpdateMany: vi.fn(),
  rsvpDeleteMany: vi.fn(),
  mediaCount: vi.fn(),
  storageDelete: vi.fn(),
  hasPermission: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
  updateTag: vi.fn(),
}));
vi.mock("@/modules/auth/audit", () => ({ writeAuditLog: vi.fn() }));
vi.mock("@/modules/auth/guard", () => ({
  requireAdminAction: async () => ({ id: "admin_1", name: "Admin" }),
  hasDbPermission: m.hasPermission,
  listStaffWhoCan: async () => [{ id: "staff_ok", name: "A", role: "X" }],
}));
vi.mock("@/modules/media/storage", () => ({
  getStorageProvider: () => ({
    name: "local",
    getUrl: (id: string) => `/uploads/${id}`,
    delete: m.storageDelete,
  }),
}));
vi.mock("@/lib/db", () => ({
  db: {
    invitationOrder: { findUnique: m.orderFind, update: m.orderUpdate },
    invitation: {
      create: m.invitationCreate,
      updateMany: m.invitationUpdateMany,
    },
    rsvpResponse: { deleteMany: m.rsvpDeleteMany },
    mediaAsset: { count: m.mediaCount },
    $transaction: async () => [],
  },
}));

import {
  anonymizeInvitationOrderAction,
  assignInvitationOrderAction,
  createInvitationFromOrderAction,
  deleteRsvpAction,
} from "./admin-actions";

describe("invitation order privacy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.mediaCount.mockResolvedValue(0);
    m.hasPermission.mockResolvedValue(true);
  });

  it("removes client details, the invitation, guest replies and only order photos", async () => {
    m.orderFind.mockResolvedValue({
      id: "o1",
      deletedAt: null,
      attachedFiles: [
        { publicId: "a.jpg", url: "/uploads/a.jpg" },
        { publicId: "library.jpg", url: "/uploads/library.jpg" },
      ],
      invitations: [{ id: "inv1", slug: "s1" }],
    });
    m.mediaCount.mockResolvedValueOnce(0).mockResolvedValueOnce(1);

    const res = await anonymizeInvitationOrderAction("o1");

    expect(res.ok).toBe(true);
    expect(res.message).toContain("1 uploaded photos could not");
    expect(m.orderUpdate.mock.calls[0]?.[0].data).toMatchObject({
      phone: "REDACTED",
      internalNotes: [],
      attachedFiles: [],
    });
    expect(m.rsvpDeleteMany).toHaveBeenCalledWith({
      where: { invitationId: { in: ["inv1"] } },
    });
    expect(m.invitationUpdateMany.mock.calls[0]?.[0].data.status).toBe(
      "DISABLED"
    );
    expect(m.storageDelete.mock.calls).toEqual([["a.jpg", "image"]]);
  });

  it("does not copy the client's private notes into the invitation", async () => {
    m.orderFind.mockResolvedValue({
      id: "o1",
      deletedAt: null,
      clientName: "Dawit",
      preferredLocales: ["en"],
      customizationNotes: "Call me on 0911",
      attachedFiles: [],
      invitations: [],
    });
    m.invitationCreate.mockResolvedValue({ id: "inv1", slug: "s1" });
    await createInvitationFromOrderAction("o1");
    expect(JSON.stringify(m.invitationCreate.mock.calls)).not.toContain(
      "Call me"
    );
  });

  it("checks roles for guest replies and assignment", async () => {
    m.hasPermission.mockResolvedValue(false);
    const res = await deleteRsvpAction({ invitationId: "i", rsvpId: "r" });
    expect(res.ok).toBe(false);
    expect(m.rsvpDeleteMany).not.toHaveBeenCalled();

    m.orderFind.mockResolvedValue({ id: "o1", deletedAt: null });
    expect(
      (await assignInvitationOrderAction({ orderId: "o1", assignedToId: "x" }))
        .ok
    ).toBe(false);
  });
});

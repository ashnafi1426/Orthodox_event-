// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  writeAuditLog: vi.fn(),
  revalidatePath: vi.fn(),
  permissionFindFirst: vi.fn(),
  permissionFindUnique: vi.fn(),
  permissionCreate: vi.fn(),
  permissionUpdateMany: vi.fn(),
  permissionDeleteMany: vi.fn(),
  roleFindUnique: vi.fn(),
  rolePermissionCreateMany: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("./guard", () => ({
  requirePermission: mocks.requirePermission,
}));

vi.mock("./audit", () => ({
  writeAuditLog: mocks.writeAuditLog,
}));

vi.mock("@/lib/db", () => ({
  db: {
    permission: {
      findFirst: mocks.permissionFindFirst,
      findUnique: mocks.permissionFindUnique,
      create: mocks.permissionCreate,
      updateMany: mocks.permissionUpdateMany,
      deleteMany: mocks.permissionDeleteMany,
    },
    role: {
      findUnique: mocks.roleFindUnique,
    },
    rolePermission: {
      createMany: mocks.rolePermissionCreateMany,
    },
    $transaction: mocks.transaction,
  },
}));

import {
  createPermissionAction,
  createPermissionGroupAction,
  deletePermissionGroupAction,
  deletePermissionsAction,
  renamePermissionGroupAction,
} from "./permissions-actions";

describe("permissions-actions", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("denies non-SUPER_ADMIN users from creating permission groups", async () => {
    mocks.requirePermission.mockResolvedValueOnce({
      id: "u-2",
      role: "CONTENT_ADMIN",
    });

    const res = await createPermissionGroupAction({ name: "Audit Logs" });
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/Only Super Admins/i);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("creates a permission group, grants to SUPER_ADMIN, and writes audit log", async () => {
    mocks.requirePermission.mockResolvedValueOnce({
      id: "u-1",
      role: "SUPER_ADMIN",
    });
    mocks.permissionFindFirst.mockResolvedValueOnce(null);
    mocks.permissionCreate.mockImplementation((args) => args);
    mocks.transaction.mockResolvedValueOnce([
      { id: "p-1", module: "audit_logs", action: "READ" },
      { id: "p-2", module: "audit_logs", action: "CREATE" },
    ]);
    mocks.roleFindUnique.mockResolvedValueOnce({ id: "role-super" });
    mocks.rolePermissionCreateMany.mockResolvedValueOnce({ count: 2 });

    const res = await createPermissionGroupAction({
      name: "Audit Logs",
      actions: ["READ", "CREATE"],
    });

    expect(res.ok).toBe(true);
    expect(mocks.rolePermissionCreateMany).toHaveBeenCalledWith({
      data: [
        { roleId: "role-super", permissionId: "p-1" },
        { roleId: "role-super", permissionId: "p-2" },
      ],
      skipDuplicates: true,
    });
    expect(mocks.writeAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "PERMISSION_GROUP_CREATED",
        entityId: "audit_logs",
      })
    );
  });

  it("renames and deletes a permission group", async () => {
    mocks.requirePermission.mockResolvedValue({
      id: "u-1",
      role: "SUPER_ADMIN",
    });
    mocks.permissionFindFirst.mockResolvedValueOnce(null);
    mocks.permissionUpdateMany.mockResolvedValueOnce({ count: 3 });

    const renameRes = await renamePermissionGroupAction({
      oldModule: "audit_logs",
      newName: "Security Audit",
    });
    expect(renameRes.ok).toBe(true);
    expect(mocks.permissionUpdateMany).toHaveBeenCalledWith({
      where: { module: "audit_logs" },
      data: { module: "security_audit" },
    });

    mocks.permissionDeleteMany.mockResolvedValueOnce({ count: 3 });
    const delRes = await deletePermissionGroupAction("security_audit");
    expect(delRes.ok).toBe(true);
    expect(mocks.writeAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "PERMISSION_GROUP_DELETED",
        entityId: "security_audit",
      })
    );
  });

  it("creates and deletes individual permissions", async () => {
    mocks.requirePermission.mockResolvedValue({
      id: "u-1",
      role: "SUPER_ADMIN",
    });
    mocks.permissionFindUnique.mockResolvedValueOnce(null);
    mocks.permissionCreate.mockResolvedValueOnce({
      id: "p-9",
      module: "checkin",
      action: "CREATE",
    });
    mocks.roleFindUnique.mockResolvedValueOnce({ id: "role-super" });

    const createRes = await createPermissionAction({
      module: "checkin",
      action: "CREATE",
    });
    expect(createRes.ok).toBe(true);
    expect(mocks.rolePermissionCreateMany).toHaveBeenCalled();

    mocks.permissionDeleteMany.mockResolvedValueOnce({ count: 1 });
    const delRes = await deletePermissionsAction(["p-9"]);
    expect(delRes.ok).toBe(true);
    expect(mocks.permissionDeleteMany).toHaveBeenCalledWith({
      where: { id: { in: ["p-9"] } },
    });
  });
});

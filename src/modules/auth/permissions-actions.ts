"use server";

import { revalidatePath } from "next/cache";
import type { AdminRole } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { writeAuditLog } from "./audit";
import { requirePermission } from "./guard";

export interface PermissionMatrixResult {
  ok: boolean;
  message: string;
}

export async function updateRolePermissionsAction(input: {
  roleKey: AdminRole;
  permissionIds: string[];
}): Promise<PermissionMatrixResult> {
  const actor = await requirePermission("users", "UPDATE");
  if (actor.role !== "SUPER_ADMIN") {
    return {
      ok: false,
      message: "Only Super Admins can modify the permission matrix.",
    };
  }

  if (input.roleKey === "SUPER_ADMIN") {
    return {
      ok: false,
      message: "SUPER_ADMIN permissions are locked read-only.",
    };
  }

  const role = await db.role.findUnique({
    where: { key: input.roleKey },
    include: {
      permissions: { select: { permissionId: true } },
    },
  });

  if (!role) {
    return { ok: false, message: "Role not found." };
  }

  const validPermissions = await db.permission.findMany({
    where: { id: { in: input.permissionIds } },
    select: { id: true, module: true, action: true },
  });
  const validIds = validPermissions.map((p) => p.id);

  const beforeIds = role.permissions.map((p) => p.permissionId);

  await db.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({
      where: { roleId: role.id },
    });
    if (validIds.length > 0) {
      await tx.rolePermission.createMany({
        data: validIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
      });
    }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "ROLE_PERMISSIONS_UPDATED",
    entity: "Role",
    entityId: role.id,
    before: { roleKey: role.key, permissionCount: beforeIds.length },
    after: { roleKey: role.key, permissionCount: validIds.length },
  });

  revalidatePath("/admin/permissions");
  revalidatePath("/admin/roles");
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    message: `Updated permissions for ${role.name}.`,
  };
}

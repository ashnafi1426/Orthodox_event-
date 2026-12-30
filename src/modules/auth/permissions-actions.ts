"use server";

import { revalidatePath } from "next/cache";
import { PermissionAction, type AdminRole } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { writeAuditLog } from "./audit";
import { requirePermission } from "./guard";

export interface PermissionMatrixResult {
  ok: boolean;
  message: string;
}

const VALID_ACTIONS = new Set<string>(Object.values(PermissionAction));

function toModuleSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

async function requireSuperAdminForPermissions(): Promise<
  { ok: true; actorId: string } | { ok: false; result: PermissionMatrixResult }
> {
  const actor = await requirePermission("users", "UPDATE");
  if (actor.role !== "SUPER_ADMIN") {
    return {
      ok: false,
      result: {
        ok: false,
        message: "Only Super Admins can modify permissions.",
      },
    };
  }
  return { ok: true, actorId: actor.id };
}

async function grantToSuperAdmin(permissionIds: string[]) {
  if (permissionIds.length === 0) return;
  const superAdminRole = await db.role.findUnique({
    where: { key: "SUPER_ADMIN" },
    select: { id: true },
  });
  if (!superAdminRole) return;
  await db.rolePermission.createMany({
    data: permissionIds.map((permissionId) => ({
      roleId: superAdminRole.id,
      permissionId,
    })),
    skipDuplicates: true,
  });
}

function revalidatePermissionPaths() {
  revalidatePath("/admin/permissions");
  revalidatePath("/admin/roles");
  revalidatePath("/admin", "layout");
}

export async function updateRolePermissionsAction(input: {
  roleKey: AdminRole;
  permissionIds: string[];
}): Promise<PermissionMatrixResult> {
  const guard = await requireSuperAdminForPermissions();
  if (!guard.ok) return guard.result;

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
    actorId: guard.actorId,
    action: "ROLE_PERMISSIONS_UPDATED",
    entity: "Role",
    entityId: role.id,
    before: { roleKey: role.key, permissionCount: beforeIds.length },
    after: { roleKey: role.key, permissionCount: validIds.length },
  });

  revalidatePermissionPaths();
  return {
    ok: true,
    message: `Updated permissions for ${role.name}.`,
  };
}

export async function createPermissionGroupAction(input: {
  name: string;
  actions?: PermissionAction[];
}): Promise<PermissionMatrixResult> {
  const guard = await requireSuperAdminForPermissions();
  if (!guard.ok) return guard.result;

  const moduleSlug = toModuleSlug(input.name);
  if (moduleSlug.length < 2) {
    return { ok: false, message: "Please enter a valid group name." };
  }

  const existing = await db.permission.findFirst({
    where: { module: moduleSlug },
    select: { id: true },
  });
  if (existing) {
    return {
      ok: false,
      message: `Permission group "${moduleSlug}" already exists.`,
    };
  }

  const requestedActions = (input.actions ?? ["READ"]).filter((a) =>
    VALID_ACTIONS.has(a)
  );
  const actionsToCreate: PermissionAction[] =
    requestedActions.length > 0 ? requestedActions : ["READ"];

  const created = await db.$transaction(
    actionsToCreate.map((action) =>
      db.permission.create({
        data: { module: moduleSlug, action },
      })
    )
  );

  await grantToSuperAdmin(created.map((c) => c.id));

  await writeAuditLog({
    actorId: guard.actorId,
    action: "PERMISSION_GROUP_CREATED",
    entity: "Permission",
    entityId: moduleSlug,
    after: { module: moduleSlug, actions: actionsToCreate },
  });

  revalidatePermissionPaths();
  return {
    ok: true,
    message: `Created permission group "${moduleSlug.replace(/_/g, " ")}" with ${created.length} permission(s).`,
  };
}

export async function renamePermissionGroupAction(input: {
  oldModule: string;
  newName: string;
}): Promise<PermissionMatrixResult> {
  const guard = await requireSuperAdminForPermissions();
  if (!guard.ok) return guard.result;

  const nextSlug = toModuleSlug(input.newName);
  if (nextSlug.length < 2) {
    return { ok: false, message: "Please enter a valid group name." };
  }
  if (nextSlug === input.oldModule) {
    return { ok: true, message: "Group name unchanged." };
  }

  const conflict = await db.permission.findFirst({
    where: { module: nextSlug },
    select: { id: true },
  });
  if (conflict) {
    return {
      ok: false,
      message: `Permission group "${nextSlug}" already exists.`,
    };
  }

  const updated = await db.permission.updateMany({
    where: { module: input.oldModule },
    data: { module: nextSlug },
  });

  if (updated.count === 0) {
    return { ok: false, message: "Permission group not found." };
  }

  await writeAuditLog({
    actorId: guard.actorId,
    action: "PERMISSION_GROUP_RENAMED",
    entity: "Permission",
    entityId: nextSlug,
    before: { module: input.oldModule },
    after: { module: nextSlug },
  });

  revalidatePermissionPaths();
  return {
    ok: true,
    message: `Renamed group to "${nextSlug.replace(/_/g, " ")}".`,
  };
}

export async function deletePermissionGroupAction(
  moduleName: string
): Promise<PermissionMatrixResult> {
  const guard = await requireSuperAdminForPermissions();
  if (!guard.ok) return guard.result;

  const deleted = await db.permission.deleteMany({
    where: { module: moduleName },
  });
  if (deleted.count === 0) {
    return { ok: false, message: "Permission group not found." };
  }

  await writeAuditLog({
    actorId: guard.actorId,
    action: "PERMISSION_GROUP_DELETED",
    entity: "Permission",
    entityId: moduleName,
    before: { module: moduleName, count: deleted.count },
  });

  revalidatePermissionPaths();
  return {
    ok: true,
    message: `Deleted group "${moduleName.replace(/_/g, " ")}" (${deleted.count} permissions).`,
  };
}

export async function createPermissionAction(input: {
  module: string;
  action: PermissionAction;
  description?: string;
}): Promise<PermissionMatrixResult> {
  const guard = await requireSuperAdminForPermissions();
  if (!guard.ok) return guard.result;

  const moduleSlug = toModuleSlug(input.module);
  if (moduleSlug.length < 2) {
    return { ok: false, message: "Please select or enter a valid group." };
  }
  if (!VALID_ACTIONS.has(input.action)) {
    return { ok: false, message: "Invalid permission action." };
  }

  const existing = await db.permission.findUnique({
    where: { module_action: { module: moduleSlug, action: input.action } },
    select: { id: true },
  });
  if (existing) {
    return {
      ok: false,
      message: `Permission "${moduleSlug}.${input.action.toLowerCase()}" already exists.`,
    };
  }

  const created = await db.permission.create({
    data: {
      module: moduleSlug,
      action: input.action,
      description: input.description?.trim() || null,
    },
  });

  await grantToSuperAdmin([created.id]);

  await writeAuditLog({
    actorId: guard.actorId,
    action: "PERMISSION_CREATED",
    entity: "Permission",
    entityId: created.id,
    after: { module: moduleSlug, action: input.action },
  });

  revalidatePermissionPaths();
  return {
    ok: true,
    message: `Created permission "${moduleSlug}.${input.action.toLowerCase()}".`,
  };
}

export async function deletePermissionsAction(
  permissionIds: string[]
): Promise<PermissionMatrixResult> {
  const guard = await requireSuperAdminForPermissions();
  if (!guard.ok) return guard.result;

  const ids = permissionIds.filter(Boolean);
  if (ids.length === 0) {
    return { ok: false, message: "No permissions selected." };
  }

  const deleted = await db.permission.deleteMany({
    where: { id: { in: ids } },
  });

  await writeAuditLog({
    actorId: guard.actorId,
    action: "PERMISSION_DELETED",
    entity: "Permission",
    entityId: ids[0] ?? "bulk",
    before: { count: deleted.count, ids },
  });

  revalidatePermissionPaths();
  return {
    ok: true,
    message: `Deleted ${deleted.count} permission(s).`,
  };
}

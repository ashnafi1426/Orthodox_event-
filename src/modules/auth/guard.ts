import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { PermissionAction } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { auth } from "./auth";
import {
  can,
  fromPermissionAction,
  toPermissionAction,
  type AdminAction,
  type AdminResource,
} from "./permissions";

export async function getAdminUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await db.adminUser.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      roleId: true,
      isActive: true,
      mustChangePassword: true,
      totpEnabled: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}

export async function hasDbPermission(
  user: {
    id: string;
    role: string;
    roleId?: string | null;
    isActive: boolean;
  },
  module: AdminResource,
  action: AdminAction | PermissionAction
): Promise<boolean> {
  if (!user.isActive) return false;

  const normalizedAction = fromPermissionAction(action);
  const permAction = toPermissionAction(action);

  if (typeof db.rolePermission?.findFirst === "function") {
    try {
      const rolePerm = await db.rolePermission.findFirst({
        where: {
          role: user.roleId ? { id: user.roleId } : { key: user.role as never },
          permission: {
            module,
            action: permAction,
          },
        },
        select: { id: true },
      });
      if (rolePerm) {
        return true;
      }
      // If RolePermission table has rows for this role, deny by default
      const roleHasAny = await db.rolePermission.findFirst({
        where: {
          role: user.roleId ? { id: user.roleId } : { key: user.role as never },
        },
        select: { id: true },
      });
      if (roleHasAny) {
        return false;
      }
    } catch {
      // Fall back to static matrix when DB is mocked without rolePermission
    }
  }

  return can(user, normalizedAction, module);
}

export async function requireAdminPage(
  action: AdminAction,
  resource: AdminResource
) {
  const user = await getAdminUser();
  if (!user) {
    redirect("/admin/login");
  }

  if (user.mustChangePassword) {
    redirect("/admin/change-password");
  }

  if (!(await hasDbPermission(user, resource, action))) {
    return { authorized: false as const, user };
  }

  return { authorized: true as const, user };
}

export async function requirePermission(
  module: AdminResource,
  action: AdminAction | PermissionAction
) {
  const user = await getAdminUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  if (user.mustChangePassword) {
    throw new Error("PASSWORD_CHANGE_REQUIRED");
  }

  if (!(await hasDbPermission(user, module, action))) {
    throw new Error("FORBIDDEN");
  }

  return user;
}

export async function requireAdminAction(
  action: AdminAction,
  resource: AdminResource
) {
  return requirePermission(resource, action);
}

export async function requireApiPermission(
  module: AdminResource,
  action: AdminAction | PermissionAction
): Promise<
  | {
      ok: true;
      user: NonNullable<Awaited<ReturnType<typeof getAdminUser>>>;
    }
  | {
      ok: false;
      response: NextResponse;
    }
> {
  const user = await getAdminUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (
    user.mustChangePassword ||
    !(await hasDbPermission(user, module, action))
  ) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { ok: true, user };
}

const ALL_RESOURCES: AdminResource[] = [
  "dashboard",
  "pages",
  "services",
  "portfolio",
  "gallery",
  "invitations",
  "invitation_templates",
  "invitation_orders",
  "blog",
  "inquiries",
  "testimonials",
  "languages",
  "users",
  "seo",
  "settings",
  "audit",
];

export async function getAllowedReadResources(user: {
  id: string;
  role: string;
  roleId?: string | null;
  isActive: boolean;
}): Promise<AdminResource[]> {
  if (!user.isActive) return [];

  if (typeof db.rolePermission?.findMany === "function") {
    try {
      const rows = await db.rolePermission.findMany({
        where: {
          role: user.roleId ? { id: user.roleId } : { key: user.role as never },
        },
        include: {
          permission: { select: { module: true, action: true } },
        },
      });
      if (rows.length > 0) {
        const set = new Set<AdminResource>();
        for (const row of rows) {
          if (row.permission.action === "READ") {
            set.add(row.permission.module as AdminResource);
          }
        }
        return Array.from(set);
      }
    } catch {
      // Fallback to static matrix
    }
  }

  return ALL_RESOURCES.filter((res) => can(user, "read", res));
}

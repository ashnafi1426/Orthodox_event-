import { cache } from "react";
import type { AdminRole } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { ROLE_MATRIX, toPermissionAction } from "./permissions";
import {
  ALL_ADMIN_RESOURCES,
  canAllPermissionSlugs,
  canAnyPermissionSlug,
  canPermissionSlug,
  deriveReadResourcesFromPermissions,
  deriveUpdateResourcesFromPermissions,
  formatPermissionSlug,
} from "./permission-helpers";

export {
  ALL_ADMIN_RESOURCES,
  canAllPermissionSlugs,
  canAnyPermissionSlug,
  canPermissionSlug,
  deriveReadResourcesFromPermissions,
  deriveUpdateResourcesFromPermissions,
  formatPermissionSlug,
};

export interface AuthSubject {
  id: string;
  role: AdminRole | string;
  roleId?: string | null;
  isActive: boolean;
}

function getStaticFallbackPermissions(role: string): string[] {
  const matrix = ROLE_MATRIX[role as AdminRole];
  if (!matrix) return [];

  const set = new Set<string>();
  if (role === "SUPER_ADMIN") {
    set.add("*");
  }
  for (const [mod, actions] of Object.entries(matrix)) {
    if (!actions) continue;
    for (const act of actions) {
      const permAct = toPermissionAction(act);
      set.add(formatPermissionSlug(mod, permAct));
    }
  }
  return Array.from(set);
}

async function resolveEffectivePermissionsUncached(
  user: AuthSubject
): Promise<string[]> {
  if (!user.isActive) return [];

  if (user.role === "SUPER_ADMIN") {
    return getStaticFallbackPermissions("SUPER_ADMIN");
  }

  if (typeof db.rolePermission?.findMany === "function") {
    try {
      const rows = await db.rolePermission.findMany({
        where: {
          role: { key: user.role as never },
        },
        include: {
          permission: { select: { module: true, action: true } },
        },
      });

      if (rows.length > 0) {
        const set = new Set<string>();
        for (const row of rows) {
          const mod = row.permission.module.toLowerCase();
          const act = row.permission.action.toLowerCase();
          set.add(`${mod}.${act}`);
          // Any action on a module grants read access to open that module
          set.add(`${mod}.read`);
          if (mod === "invitation_templates" || mod === "invitation_orders") {
            set.add("invitations.read");
          }
        }
        return Array.from(set);
      }

      if (typeof db.role?.findUnique === "function") {
        const roleExists = await db.role.findUnique({
          where: { key: user.role as never },
          select: { id: true },
        });
        if (roleExists) {
          return [];
        }
      }
    } catch {
      // Fall back to static matrix when DB is mocked/unseeded
    }
  }

  return getStaticFallbackPermissions(user.role);
}

const getCachedEffectivePermissions = cache(
  async (
    id: string,
    role: string,
    roleId: string | null,
    isActive: boolean
  ): Promise<string[]> =>
    resolveEffectivePermissionsUncached({ id, role, roleId, isActive })
);

/**
 * Single source of truth for resolving a user's effective permissions from DB
 * (cached per server request via React `cache()`).
 */
export async function getEffectivePermissions(
  user: AuthSubject
): Promise<string[]> {
  if (!user.isActive) return [];
  // In vitest/unit tests, call uncached directly so mock changes between tests take effect immediately.
  if (process.env.VITEST) {
    return resolveEffectivePermissionsUncached(user);
  }
  return getCachedEffectivePermissions(
    user.id,
    String(user.role),
    user.roleId ?? null,
    user.isActive
  );
}

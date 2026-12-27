"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AdminRole } from "@/generated/prisma/client";
import {
  canAllPermissionSlugs,
  canAnyPermissionSlug,
  canPermissionSlug,
} from "@/modules/auth/permission-helpers";

export interface AdminAuthUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
}

interface AdminAuthContextValue {
  user: AdminAuthUser | null;
  permissions: string[];
  can: (permissionSlug?: string | null) => boolean;
  canAny: (slugs: readonly string[]) => boolean;
  canAll: (slugs: readonly string[]) => boolean;
  hasRole: (role: AdminRole) => boolean;
  hasAnyRole: (roles: readonly AdminRole[]) => boolean;
  refreshPermissions: () => Promise<void>;
}

const AdminAuthContext = React.createContext<AdminAuthContextValue | null>(
  null
);

export function AdminAuthProvider({
  user,
  initialPermissions,
  children,
}: {
  user: AdminAuthUser;
  initialPermissions: string[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const initialKey = initialPermissions.join("|");
  const [override, setOverride] = React.useState<{
    key: string;
    list: string[];
  } | null>(null);
  const permissions = React.useMemo(
    () =>
      override && override.key === initialKey
        ? override.list
        : initialPermissions,
    [override, initialKey, initialPermissions]
  );

  const refreshPermissions = React.useCallback(async () => {
    try {
      const res = await fetch("/api/admin/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { permissions?: string[] };
        if (Array.isArray(data.permissions)) {
          setOverride({ key: initialKey, list: data.permissions });
        }
      }
    } catch {
      // ignore network error; router.refresh() still syncs server components
    } finally {
      router.refresh();
    }
  }, [router, initialKey]);

  const value = React.useMemo<AdminAuthContextValue>(
    () => ({
      user,
      permissions,
      can: (slug) =>
        user.role === "SUPER_ADMIN" || canPermissionSlug(permissions, slug),
      canAny: (slugs) =>
        user.role === "SUPER_ADMIN" || canAnyPermissionSlug(permissions, slugs),
      canAll: (slugs) =>
        user.role === "SUPER_ADMIN" ||
        canAllPermissionSlugs(permissions, slugs),
      hasRole: (role) => user.role === role,
      hasAnyRole: (roles) => roles.includes(user.role),
      refreshPermissions,
    }),
    [user, permissions, refreshPermissions]
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = React.useContext(AdminAuthContext);
  if (!ctx) {
    return {
      user: null,
      permissions: [],
      can: () => false,
      canAny: () => false,
      canAll: () => false,
      hasRole: () => false,
      hasAnyRole: () => false,
      refreshPermissions: async () => {},
    };
  }
  return ctx;
}

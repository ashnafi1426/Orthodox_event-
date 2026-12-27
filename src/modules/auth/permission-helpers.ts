import type { AdminAction, AdminResource } from "./permissions";

export const ALL_ADMIN_RESOURCES: AdminResource[] = [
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

export function formatPermissionSlug(
  module: string,
  action: AdminAction | string
): string {
  return `${module.toLowerCase()}.${String(action).toLowerCase()}`;
}

/**
 * Pure permission checker usable on both server and client.
 * Supports:
 * - "*" (Super Admin wildcard)
 * - exact slug match (e.g. "portfolio.create")
 * - module wildcard (e.g. "portfolio.*" matches "portfolio.read")
 */
export function canPermissionSlug(
  permissions: readonly string[],
  requiredSlug?: string | null
): boolean {
  if (!requiredSlug) return true;
  const target = requiredSlug.trim().toLowerCase();
  if (!target) return true;

  if (permissions.includes("*")) return true;
  if (permissions.includes(target)) return true;

  const [mod] = target.split(".");
  if (mod && permissions.includes(`${mod}.*`)) {
    return true;
  }

  return false;
}

export function canAnyPermissionSlug(
  permissions: readonly string[],
  slugs: readonly string[]
): boolean {
  return slugs.some((slug) => canPermissionSlug(permissions, slug));
}

export function canAllPermissionSlugs(
  permissions: readonly string[],
  slugs: readonly string[]
): boolean {
  return slugs.every((slug) => canPermissionSlug(permissions, slug));
}

export function deriveReadResourcesFromPermissions(
  permissions: readonly string[]
): AdminResource[] {
  if (permissions.includes("*")) {
    return [...ALL_ADMIN_RESOURCES];
  }
  const set = new Set<AdminResource>();
  for (const res of ALL_ADMIN_RESOURCES) {
    if (canPermissionSlug(permissions, `${res}.read`)) {
      set.add(res);
    }
  }
  return Array.from(set);
}

export function deriveUpdateResourcesFromPermissions(
  permissions: readonly string[]
): AdminResource[] {
  if (permissions.includes("*")) {
    return [...ALL_ADMIN_RESOURCES];
  }
  const set = new Set<AdminResource>();
  for (const slug of permissions) {
    const [mod, act] = slug.split(".");
    if (!mod || !act) continue;
    if (act !== "read" && ALL_ADMIN_RESOURCES.includes(mod as AdminResource)) {
      const resource = mod as AdminResource;
      set.add(resource);
      if (
        resource === "invitation_templates" ||
        resource === "invitation_orders"
      ) {
        set.add("invitations");
      }
    }
  }
  return Array.from(set);
}

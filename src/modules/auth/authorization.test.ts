import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  canAllPermissionSlugs,
  canAnyPermissionSlug,
  canPermissionSlug,
  deriveReadResourcesFromPermissions,
  deriveUpdateResourcesFromPermissions,
  getEffectivePermissions,
} from "./authorization";

const mockDb = vi.hoisted(() => ({
  rolePermission: { findMany: vi.fn() },
  role: { findUnique: vi.fn() },
}));

vi.mock("@/lib/db", () => ({ db: mockDb }));

describe("AuthorizationService (Next.js unified RBAC)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("supports exact slugs, module wildcards, and '*' wildcard", () => {
    expect(canPermissionSlug(["portfolio.read"], "portfolio.read")).toBe(true);
    expect(canPermissionSlug(["portfolio.read"], "portfolio.create")).toBe(
      false
    );
    expect(canPermissionSlug(["portfolio.*"], "portfolio.create")).toBe(true);
    expect(canPermissionSlug(["*"], "settings.update")).toBe(true);
    expect(
      canAnyPermissionSlug(["blog.read"], ["services.read", "blog.read"])
    ).toBe(true);
    expect(
      canAllPermissionSlugs(
        ["blog.read", "blog.create"],
        ["blog.read", "blog.create"]
      )
    ).toBe(true);
  });

  it("resolves effective permissions from DB RolePermission and derives sidebar resources", async () => {
    mockDb.rolePermission.findMany.mockResolvedValue([
      { permission: { module: "dashboard", action: "READ" } },
      { permission: { module: "blog", action: "CREATE" } },
      { permission: { module: "invitation_orders", action: "UPDATE" } },
    ]);

    const perms = await getEffectivePermissions({
      id: "u-1",
      role: "INQUIRY_MANAGER",
      roleId: "r-INQUIRY_MANAGER",
      isActive: true,
    });

    expect(perms).toContain("dashboard.read");
    expect(perms).toContain("blog.create");
    expect(perms).toContain("blog.read");
    expect(perms).toContain("invitation_orders.update");
    expect(perms).toContain("invitations.read");

    const readResources = deriveReadResourcesFromPermissions(perms);
    const updateResources = deriveUpdateResourcesFromPermissions(perms);
    expect(readResources).toEqual(
      expect.arrayContaining(["dashboard", "blog", "invitations"])
    );
    expect(updateResources).toEqual(
      expect.arrayContaining(["blog", "invitations"])
    );
  });

  it("returns empty permissions when DB role exists with 0 assigned permissions", async () => {
    mockDb.rolePermission.findMany.mockResolvedValue([]);
    mockDb.role.findUnique.mockResolvedValue({ id: "r-PORTFOLIO_MANAGER" });

    const perms = await getEffectivePermissions({
      id: "u-2",
      role: "PORTFOLIO_MANAGER",
      roleId: "r-PORTFOLIO_MANAGER",
      isActive: true,
    });

    expect(perms).toEqual([]);
    expect(deriveReadResourcesFromPermissions(perms)).toEqual([]);
  });
});

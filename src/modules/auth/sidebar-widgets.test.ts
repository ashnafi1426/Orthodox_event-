import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminRole } from "@/generated/prisma/client";
import {
  ADMIN_NAV_ITEMS,
  getSidebarNavForResources,
} from "@/components/admin/AdminShell";
import { can, type AdminResource } from "./permissions";
import { getAllowedReadResources } from "./guard";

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
  adminUser: { findUnique: vi.fn(), count: vi.fn() },
  rolePermission: { findFirst: vi.fn(), findMany: vi.fn() },
  inquiry: {
    count: vi.fn(),
    groupBy: vi.fn(),
    findMany: vi.fn().mockResolvedValue([]),
  },
  page: { count: vi.fn() },
  service: { count: vi.fn() },
  blogPost: { count: vi.fn() },
  testimonial: { count: vi.fn() },
  portfolioProject: { count: vi.fn() },
  mediaAsset: { count: vi.fn() },
  auditLog: { count: vi.fn(), create: vi.fn(), findMany: vi.fn() },
  role: { findUnique: vi.fn() },
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: mockDb }));
vi.mock("./auth", () => ({
  auth: vi.fn(async () =>
    mockAuthState.user ? { user: { id: mockAuthState.user.id } } : null
  ),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

import { GET as superAdminWidget } from "@/app/api/admin/widgets/super-admin/route";
import { GET as contentAdminWidget } from "@/app/api/admin/widgets/content-admin/route";
import { GET as portfolioManagerWidget } from "@/app/api/admin/widgets/portfolio-manager/route";
import { GET as inquiryManagerWidget } from "@/app/api/admin/widgets/inquiry-manager/route";
import { updateRolePermissionsAction } from "./permissions-actions";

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

function setActor(role: AdminRole | null) {
  if (!role) {
    mockAuthState.user = null;
    mockDb.adminUser.findUnique.mockResolvedValue(null);
    return;
  }
  const actor = {
    id: `u-${role}`,
    email: `${role.toLowerCase()}@sephelia-dev.local`,
    name: role,
    role,
    roleId: `r-${role}`,
    isActive: true,
    mustChangePassword: false,
    totpEnabled: false,
  };
  mockAuthState.user = actor;
  mockDb.adminUser.findUnique.mockResolvedValue(actor);
}

describe("Sidebar navigation matches permission matrix for all 4 roles", () => {
  const roles: AdminRole[] = [
    "SUPER_ADMIN",
    "CONTENT_ADMIN",
    "PORTFOLIO_MANAGER",
    "INQUIRY_MANAGER",
  ];

  for (const role of roles) {
    it(`renders exact READ-permitted sidebar items for ${role}`, () => {
      const allowedResources = ALL_RESOURCES.filter((res) =>
        can({ role, isActive: true }, "read", res)
      );
      const sidebarItems = getSidebarNavForResources(allowedResources);
      const expectedItems = ADMIN_NAV_ITEMS.filter((item) =>
        can({ role, isActive: true }, "read", item.resource)
      );

      expect(sidebarItems.map((i) => i.href)).toEqual(
        expectedItems.map((i) => i.href)
      );

      if (role === "SUPER_ADMIN") {
        expect(sidebarItems.some((i) => i.href === "/admin/users")).toBe(true);
        expect(sidebarItems.some((i) => i.href === "/admin/permissions")).toBe(
          true
        );
        expect(sidebarItems.some((i) => i.href === "/admin/audit")).toBe(true);
      } else {
        expect(sidebarItems.some((i) => i.href === "/admin/users")).toBe(false);
        expect(sidebarItems.some((i) => i.href === "/admin/permissions")).toBe(
          false
        );
        expect(sidebarItems.some((i) => i.href === "/admin/audit")).toBe(false);
      }
    });
  }
});

describe("Protected role dashboard widget APIs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDb.rolePermission.findFirst.mockResolvedValue(null);
    mockDb.adminUser.count.mockResolvedValue(4);
    mockDb.inquiry.count.mockResolvedValue(2);
    mockDb.inquiry.groupBy.mockResolvedValue([]);
    mockDb.page.count.mockResolvedValue(5);
    mockDb.service.count.mockResolvedValue(1);
    mockDb.blogPost.count.mockResolvedValue(2);
    mockDb.testimonial.count.mockResolvedValue(1);
    mockDb.portfolioProject.count.mockResolvedValue(3);
    mockDb.mediaAsset.count.mockResolvedValue(6);
    mockDb.auditLog.count.mockResolvedValue(10);
    mockDb.auditLog.findMany.mockResolvedValue([]);
  });

  it("returns 401 when unauthenticated", async () => {
    setActor(null);
    expect((await superAdminWidget()).status).toBe(401);
    expect((await contentAdminWidget()).status).toBe(401);
    expect((await portfolioManagerWidget()).status).toBe(401);
    expect((await inquiryManagerWidget()).status).toBe(401);
  });

  it("enforces role access per widget endpoint", async () => {
    setActor("CONTENT_ADMIN");
    expect((await superAdminWidget()).status).toBe(403);
    expect((await contentAdminWidget()).status).toBe(200);
    expect((await portfolioManagerWidget()).status).toBe(403);
    expect((await inquiryManagerWidget()).status).toBe(403);

    setActor("PORTFOLIO_MANAGER");
    expect((await superAdminWidget()).status).toBe(403);
    expect((await contentAdminWidget()).status).toBe(403);
    expect((await portfolioManagerWidget()).status).toBe(200);
    expect((await inquiryManagerWidget()).status).toBe(403);

    setActor("INQUIRY_MANAGER");
    expect((await superAdminWidget()).status).toBe(403);
    expect((await contentAdminWidget()).status).toBe(403);
    expect((await portfolioManagerWidget()).status).toBe(403);
    expect((await inquiryManagerWidget()).status).toBe(200);

    setActor("SUPER_ADMIN");
    expect((await superAdminWidget()).status).toBe(200);
    expect((await contentAdminWidget()).status).toBe(200);
    expect((await portfolioManagerWidget()).status).toBe(200);
    expect((await inquiryManagerWidget()).status).toBe(200);
  });

  it("keeps SUPER_ADMIN permissions locked read-only", async () => {
    setActor("SUPER_ADMIN");
    const res = await updateRolePermissionsAction({
      roleKey: "SUPER_ADMIN",
      permissionIds: [],
    });
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/read-only/i);
  });

  it("dynamically reflects newly granted DB role permissions in the sidebar", async () => {
    mockDb.rolePermission.findMany.mockResolvedValue([
      { permission: { module: "dashboard", action: "READ" } },
      { permission: { module: "portfolio", action: "READ" } },
      { permission: { module: "blog", action: "CREATE" } },
      { permission: { module: "invitation_orders", action: "UPDATE" } },
    ]);

    const allowed = await getAllowedReadResources({
      id: "u-PORTFOLIO_MANAGER",
      role: "PORTFOLIO_MANAGER",
      roleId: "r-PORTFOLIO_MANAGER",
      isActive: true,
    });
    const navHrefs = getSidebarNavForResources(allowed).map((i) => i.href);

    expect(navHrefs).toContain("/admin");
    expect(navHrefs).toContain("/admin/portfolio");
    expect(navHrefs).toContain("/admin/blog");
    expect(navHrefs).toContain("/admin/invitations");
  });

  it("returns empty sidebar when an existing DB role has all permissions removed", async () => {
    mockDb.rolePermission.findMany.mockResolvedValue([]);
    mockDb.role.findUnique.mockResolvedValue({ id: "r-PORTFOLIO_MANAGER" });

    const allowed = await getAllowedReadResources({
      id: "u-PORTFOLIO_MANAGER",
      role: "PORTFOLIO_MANAGER",
      roleId: "r-PORTFOLIO_MANAGER",
      isActive: true,
    });

    expect(allowed).toEqual([]);
    expect(getSidebarNavForResources(allowed)).toEqual([]);
  });
});

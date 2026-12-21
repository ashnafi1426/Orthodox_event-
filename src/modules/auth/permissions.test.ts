import { describe, expect, it } from "vitest";
import { can, resourceForAdminPath } from "./permissions";

describe("RBAC permissions matrix (can)", () => {
  it("denies by default for null, inactive, or unknown roles", () => {
    expect(can(null, "read", "dashboard")).toBe(false);
    expect(can({ role: "SUPER_ADMIN", isActive: false }, "read", "users")).toBe(
      false
    );
    expect(can({ role: "UNKNOWN_ROLE", isActive: true }, "read", "pages")).toBe(
      false
    );
  });

  it("grants SUPER_ADMIN full access including users and settings", () => {
    const superAdmin = {
      id: "1",
      role: "SUPER_ADMIN" as const,
      isActive: true,
    };
    expect(can(superAdmin, "manage", "users")).toBe(true);
    expect(can(superAdmin, "update", "settings")).toBe(true);
    expect(can(superAdmin, "export", "audit")).toBe(true);
    expect(can(superAdmin, "publish", "portfolio")).toBe(true);
  });

  it("restricts CONTENT_ADMIN to content, templates, languages, and SEO", () => {
    const contentAdmin = {
      id: "2",
      role: "CONTENT_ADMIN" as const,
      isActive: true,
    };
    expect(can(contentAdmin, "publish", "pages")).toBe(true);
    expect(can(contentAdmin, "publish", "services")).toBe(true);
    expect(can(contentAdmin, "publish", "blog")).toBe(true);
    expect(can(contentAdmin, "publish", "testimonials")).toBe(true);
    expect(can(contentAdmin, "update", "languages")).toBe(true);
    expect(can(contentAdmin, "update", "seo")).toBe(true);
    expect(can(contentAdmin, "publish", "invitation_templates")).toBe(true);

    expect(can(contentAdmin, "read", "users")).toBe(false);
    expect(can(contentAdmin, "read", "settings")).toBe(false);
    expect(can(contentAdmin, "read", "portfolio")).toBe(false);
    expect(can(contentAdmin, "read", "inquiries")).toBe(false);
  });

  it("restricts PORTFOLIO_MANAGER to portfolio and gallery", () => {
    const portfolioManager = {
      id: "3",
      role: "PORTFOLIO_MANAGER" as const,
      isActive: true,
    };
    expect(can(portfolioManager, "publish", "portfolio")).toBe(true);
    expect(can(portfolioManager, "create", "gallery")).toBe(true);
    expect(can(portfolioManager, "read", "dashboard")).toBe(true);

    expect(can(portfolioManager, "read", "pages")).toBe(false);
    expect(can(portfolioManager, "read", "users")).toBe(false);
    expect(can(portfolioManager, "read", "inquiries")).toBe(false);
  });

  it("restricts INQUIRY_MANAGER to inquiries and invitation orders", () => {
    const inquiryManager = {
      id: "4",
      role: "INQUIRY_MANAGER" as const,
      isActive: true,
    };
    expect(can(inquiryManager, "update", "inquiries")).toBe(true);
    expect(can(inquiryManager, "update", "invitation_orders")).toBe(true);
    expect(can(inquiryManager, "read", "dashboard")).toBe(true);

    expect(can(inquiryManager, "read", "pages")).toBe(false);
    expect(can(inquiryManager, "read", "portfolio")).toBe(false);
    expect(can(inquiryManager, "read", "users")).toBe(false);
  });

  it("maps admin paths to their RBAC resources", () => {
    expect(resourceForAdminPath("/admin")).toBe("dashboard");
    expect(resourceForAdminPath("/admin/users")).toBe("users");
    expect(resourceForAdminPath("/admin/super-admin")).toBe("users");
    expect(resourceForAdminPath("/admin/content-admin")).toBe("pages");
    expect(resourceForAdminPath("/admin/team")).toBe("pages");
    expect(resourceForAdminPath("/admin/import")).toBe("pages");
    expect(resourceForAdminPath("/admin/portfolio/123")).toBe("portfolio");
    expect(resourceForAdminPath("/admin/portfolio-manager")).toBe("portfolio");
    expect(resourceForAdminPath("/admin/inquiries")).toBe("inquiries");
    expect(resourceForAdminPath("/admin/inquiry-manager")).toBe("inquiries");
    expect(resourceForAdminPath("/admin/invitations/orders/ord-1")).toBe(
      "invitation_orders"
    );
    expect(resourceForAdminPath("/admin/invitations/templates/tpl-1")).toBe(
      "invitation_templates"
    );
    expect(resourceForAdminPath("/admin/launch-readiness")).toBe("settings");
  });
});

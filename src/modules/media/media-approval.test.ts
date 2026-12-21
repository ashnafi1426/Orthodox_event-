import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminRole } from "@/generated/prisma/client";
import { can } from "@/modules/auth/permissions";

const mockActor = vi.hoisted(() => ({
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
  adminUser: { findUnique: vi.fn() },
  rolePermission: { findFirst: vi.fn() },
  mediaAsset: { findUnique: vi.fn(), update: vi.fn() },
  auditLog: { create: vi.fn() },
  portfolioProject: {
    count: vi.fn(),
    findMany: vi.fn(),
    findFirst: vi.fn(),
  },
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: mockDb }));
vi.mock("@/modules/auth/auth", () => ({
  auth: vi.fn(async () =>
    mockActor.user ? { user: { id: mockActor.user.id } } : null
  ),
}));

import { updateMediaMetadataAction } from "./actions";
import {
  getPublicPortfolioBySlug,
  getPublicPortfolioList,
} from "@/modules/portfolio/public-portfolio";

function setActor(role: AdminRole) {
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
  mockActor.user = actor;
  mockDb.adminUser.findUnique.mockResolvedValue(actor);
}

describe("Media clientApproved RBAC & public filtering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDb.rolePermission.findFirst.mockResolvedValue(null);
    mockDb.mediaAsset.findUnique.mockResolvedValue({
      id: "m-1",
      publicId: "pub-1",
      clientApproved: false,
      deletedAt: null,
    });
    mockDb.mediaAsset.update.mockResolvedValue({ id: "m-1" });
  });

  it("allows CONTENT_ADMIN to upload/update metadata but blocks setting clientApproved=true", async () => {
    expect(
      can({ role: "CONTENT_ADMIN", isActive: true }, "create", "gallery")
    ).toBe(true);
    expect(
      can(
        { role: "CONTENT_ADMIN", isActive: true },
        "approve_client",
        "gallery"
      )
    ).toBe(false);

    setActor("CONTENT_ADMIN");

    const okUpdate = await updateMediaMetadataAction({
      id: "m-1",
      altText: { en: "Ceremony", am: "", om: "" },
      caption: "Updated caption",
      folder: "sephelia/gallery",
      tags: ["teklil"],
      focalX: 0.5,
      focalY: 0.5,
    });
    expect(okUpdate.ok).toBe(true);

    const blockedApprove = await updateMediaMetadataAction({
      id: "m-1",
      altText: { en: "Ceremony", am: "", om: "" },
      focalX: 0.5,
      focalY: 0.5,
      clientApproved: true,
    });
    expect(blockedApprove.ok).toBe(false);
    expect(blockedApprove.message).toMatch(
      /Portfolio Managers or Super Admins/i
    );
  });

  it("allows PORTFOLIO_MANAGER and SUPER_ADMIN to set clientApproved=true", async () => {
    for (const role of ["PORTFOLIO_MANAGER", "SUPER_ADMIN"] as const) {
      setActor(role);
      const res = await updateMediaMetadataAction({
        id: "m-1",
        altText: { en: "Approved photo", am: "", om: "" },
        focalX: 0.5,
        focalY: 0.5,
        clientApproved: true,
      });
      expect(res.ok).toBe(true);
    }
  });

  it("excludes MediaAsset where clientApproved=false from public portfolio queries", async () => {
    mockDb.portfolioProject.count.mockResolvedValue(1);
    mockDb.portfolioProject.findMany.mockResolvedValue([
      {
        id: "p-1",
        slug: "approved-project",
        category: "ORTHODOX_WEDDING",
        location: "Addis Ababa",
        eventDate: null,
        status: "PUBLISHED",
        clientPermissionGranted: true,
        translations: [
          { locale: "en", title: "Approved Project", concept: "Test" },
        ],
        media: [
          {
            media: {
              id: "m-unapproved",
              url: "https://example.com/unapproved.jpg",
              altText: { en: "Unapproved" },
              clientApproved: false,
              deletedAt: null,
            },
          },
        ],
      },
    ]);

    const list = await getPublicPortfolioList({ locale: "en" });
    expect(list.items[0]?.imageUrl).toBeNull();

    mockDb.portfolioProject.findFirst.mockResolvedValue({
      id: "p-1",
      slug: "approved-project",
      category: "ORTHODOX_WEDDING",
      location: "Addis Ababa",
      eventDate: null,
      status: "PUBLISHED",
      clientPermissionGranted: true,
      translations: [
        {
          locale: "en",
          title: "Approved Project",
          description: "",
          concept: "",
          servicesProvided: [],
        },
      ],
      media: [
        {
          caption: null,
          media: {
            id: "m-unapproved",
            type: "IMAGE",
            url: "https://example.com/unapproved.jpg",
            altText: { en: "Unapproved" },
            caption: null,
            clientApproved: false,
            deletedAt: null,
          },
        },
        {
          caption: null,
          media: {
            id: "m-approved",
            type: "IMAGE",
            url: "https://example.com/approved.jpg",
            altText: { en: "Approved" },
            caption: null,
            clientApproved: true,
            deletedAt: null,
          },
        },
      ],
    });
    mockDb.portfolioProject.findMany.mockResolvedValue([]);

    const detail = await getPublicPortfolioBySlug("approved-project", "en");
    expect(detail?.gallery).toHaveLength(1);
    expect(detail?.gallery[0]?.id).toBe("m-approved");
  });
});

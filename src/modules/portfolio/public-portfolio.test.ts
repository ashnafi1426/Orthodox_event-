// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { buildImageGalleryJsonLd } from "@/modules/seo/jsonld";

const { mockFindFirst, mockFindMany, mockCount, mockRevalidatePath } =
  vi.hoisted(() => ({
    mockFindFirst: vi.fn(),
    mockFindMany: vi.fn(),
    mockCount: vi.fn(),
    mockRevalidatePath: vi.fn(),
  }));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

vi.mock("@/modules/auth/auth", () => ({
  auth: vi.fn(async () => ({
    user: {
      id: "admin-1",
      email: "admin@example.com",
      name: "Admin",
      role: "PORTFOLIO_MANAGER",
      isActive: true,
      mustChangePassword: false,
    },
  })),
}));

vi.mock("@/lib/db", () => {
  const db = {
    $transaction: vi.fn((run: (tx: unknown) => unknown) => run(db)),
    mediaAsset: { findMany: vi.fn(async () => []) },
    adminUser: {
      findUnique: vi.fn(async () => ({
        id: "admin-1",
        email: "admin@example.com",
        name: "Admin",
        role: "PORTFOLIO_MANAGER",
        isActive: true,
        mustChangePassword: false,
        totpEnabled: false,
      })),
    },
    portfolioProject: {
      findUnique: vi.fn(async () => null),
      findFirst: mockFindFirst,
      findMany: mockFindMany,
      count: mockCount,
      create: vi.fn(async ({ data }) => ({ id: "proj-1", ...data })),
      update: vi.fn(async ({ data }) => ({ id: "proj-1", ...data })),
    },
    projectTranslation: {
      upsert: vi.fn(async () => ({})),
    },
    projectMedia: {
      deleteMany: vi.fn(async () => ({})),
      createMany: vi.fn(async () => ({})),
    },
    auditLog: {
      create: vi.fn(async () => ({ id: "audit-1" })),
    },
  };
  return { db };
});

import {
  getPublicPortfolioBySlug,
  getPublicPortfolioList,
  parsePortfolioCategory,
} from "./public-portfolio";
import { savePortfolioProjectAction } from "./actions";

describe("Public portfolio data layer & permission enforcement", () => {
  it("enforces PUBLISHED + clientPermissionGranted = true in list queries", async () => {
    mockCount.mockResolvedValueOnce(0);
    mockFindMany.mockResolvedValueOnce([]);

    const cat = parsePortfolioCategory("ORTHODOX_WEDDING");
    expect(cat).toBe("ORTHODOX_WEDDING");
    expect(parsePortfolioCategory("INVALID")).toBeNull();

    await getPublicPortfolioList({ locale: "en", category: cat, page: 1 });

    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deletedAt: null,
          status: "PUBLISHED",
          clientPermissionGranted: true,
          category: "ORTHODOX_WEDDING",
        }),
      })
    );
  });

  it("returns null for unpermitted or unpublished projects (triggering 404)", async () => {
    mockFindFirst.mockResolvedValueOnce({
      id: "proj-secret",
      slug: "private-wedding",
      status: "PUBLISHED",
      clientPermissionGranted: false,
      deletedAt: null,
      translations: [],
      media: [],
    });

    const result = await getPublicPortfolioBySlug("private-wedding", "en");
    expect(result).toBeNull();
  });

  it("revalidates portfolio, weddings, home, and sitemap when saving/unpublishing", async () => {
    mockRevalidatePath.mockClear();

    const res = await savePortfolioProjectAction({
      slug: "addis-teklil",
      category: "ORTHODOX_WEDDING",
      eventDate: "",
      location: "Addis Ababa",
      status: "DRAFT",
      isFeatured: false,
      clientPermissionGranted: false,
      permissionNote: "",
      mediaIds: [],
      translations: {
        en: {
          title: "Addis Teklil",
          descriptionHtml: "<p>Draft</p>",
          concept: "",
          servicesProvided: [],
        },
        am: {
          title: "",
          descriptionHtml: "",
          concept: "",
          servicesProvided: [],
        },
        om: {
          title: "",
          descriptionHtml: "",
          concept: "",
          servicesProvided: [],
        },
      },
    });

    expect(res.ok).toBe(true);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/sitemap.xml");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/en/portfolio");
    expect(mockRevalidatePath).toHaveBeenCalledWith(
      "/en/portfolio/addis-teklil"
    );
  });

  it("builds ImageGallery JSON-LD without fake data", () => {
    const ld = buildImageGalleryJsonLd({
      name: "Addis Teklil",
      url: "https://example.com/en/portfolio/addis-teklil",
      location: "Addis Ababa",
      images: [
        { url: "https://res.cloudinary.com/demo/a.jpg", caption: "Entrance" },
      ],
    });
    expect(ld["@type"]).toBe("ImageGallery");
    expect(ld.image).toHaveLength(1);
  });
});

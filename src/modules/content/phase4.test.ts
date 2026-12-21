import { beforeEach, describe, expect, it, vi } from "vitest";
import { importContentBatch, parseCsvToObjects } from "./bulk-import";
import {
  findBrokenInternalLinks,
  runLaunchReadinessAudit,
} from "./launch-readiness";

const mockPageFindMany = vi.fn();
const mockServiceFindMany = vi.fn();
const mockServiceCategoryFindUnique = vi.fn();
const mockServiceUpsert = vi.fn();
const mockProjectFindMany = vi.fn();
const mockBlogFindMany = vi.fn();
const mockMediaFindMany = vi.fn();
const mockTestimonialFindMany = vi.fn();
const mockSettingFindMany = vi.fn();
const mockTemplateFindMany = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    page: { findMany: (...args: unknown[]) => mockPageFindMany(...args) },
    service: {
      findMany: (...args: unknown[]) => mockServiceFindMany(...args),
      upsert: (...args: unknown[]) => mockServiceUpsert(...args),
    },
    serviceCategory: {
      findUnique: (...args: unknown[]) =>
        mockServiceCategoryFindUnique(...args),
    },
    serviceTranslation: { upsert: vi.fn() },
    portfolioProject: {
      findMany: (...args: unknown[]) => mockProjectFindMany(...args),
    },
    blogPost: { findMany: (...args: unknown[]) => mockBlogFindMany(...args) },
    mediaAsset: {
      findMany: (...args: unknown[]) => mockMediaFindMany(...args),
    },
    testimonial: {
      findMany: (...args: unknown[]) => mockTestimonialFindMany(...args),
    },
    siteSetting: {
      findMany: (...args: unknown[]) => mockSettingFindMany(...args),
    },
    invitationTemplate: {
      findMany: (...args: unknown[]) => mockTemplateFindMany(...args),
    },
  },
}));

describe("findBrokenInternalLinks", () => {
  it("flags unrecognized internal links and allows valid public routes", () => {
    const issues = findBrokenInternalLinks(
      [
        {
          source: "Resource guide",
          html: `<a href="/en/weddings">Weddings</a> <a href="/en/does-not-exist">Broken</a>`,
          adminHref: "/admin/blog/1",
        },
      ],
      new Set(["/services/orthodox-weddings/full"])
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]?.detail).toContain("/en/does-not-exist");
  });
});

describe("runLaunchReadinessAudit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("detects placeholders, missing permissions, unconsented testimonials, and missing alt text", async () => {
    mockPageFindMany.mockResolvedValue([
      {
        id: "p1",
        key: "about",
        status: "DRAFT",
        translations: [
          {
            locale: "en",
            title: "About",
            body: { html: "[PLACEHOLDER – replace]" },
            seoTitle: null,
            seoDescription: null,
            ogImage: null,
          },
        ],
      },
    ]);
    mockServiceFindMany.mockResolvedValue([
      {
        id: "s1",
        slug: "teklil",
        status: "PUBLISHED",
        heroImage: null,
        category: { slug: "orthodox-weddings" },
        translations: [
          { locale: "en", title: "Teklil", summary: "ok", description: "ok" },
        ],
      },
    ]);
    mockProjectFindMany.mockResolvedValue([
      {
        id: "pr1",
        slug: "wedding-1",
        status: "PUBLISHED",
        clientPermissionGranted: false,
        translations: [],
      },
    ]);
    mockMediaFindMany.mockResolvedValue([
      { id: "m1", publicId: "img1", altText: { en: "Alt", am: "", om: "" } },
    ]);
    mockTestimonialFindMany.mockResolvedValue([
      {
        id: "t1",
        authorName: "Client A",
        consentGiven: false,
        translations: [],
      },
    ]);
    mockSettingFindMany.mockResolvedValue([
      { key: "contact", value: { phone: "[PLACEHOLDER – replace]" } },
    ]);
    mockBlogFindMany.mockResolvedValue([]);
    mockTemplateFindMany.mockResolvedValue([]);

    const report = await runLaunchReadinessAudit();
    expect(report.blockers).toBeGreaterThanOrEqual(4);
    expect(
      report.issues.some((i) => i.category === "Portfolio Permissions")
    ).toBe(true);
    expect(report.issues.some((i) => i.category === "Testimonials")).toBe(true);
    expect(report.issues.some((i) => i.category === "Media Alt Text")).toBe(
      true
    );
  });
});

describe("Bulk content import", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates dry-run mode without DB writes and rejects unpermitted published portfolio", async () => {
    mockServiceCategoryFindUnique.mockResolvedValue({ id: "cat_1" });

    const dryResult = await importContentBatch({
      entityType: "services",
      dryRun: true,
      items: [
        {
          categorySlug: "orthodox-weddings",
          slug: "valid-service",
          titleEn: "Valid Service",
        },
        {
          categorySlug: "orthodox-weddings",
          slug: "INVALID SLUG!",
          titleEn: "Bad",
        },
      ],
    });

    expect(dryResult.validCount).toBe(1);
    expect(dryResult.importedCount).toBe(0);
    expect(dryResult.errors).toHaveLength(1);
    expect(mockServiceUpsert).not.toHaveBeenCalled();

    const portResult = await importContentBatch({
      entityType: "portfolio",
      dryRun: true,
      items: [
        {
          slug: "unpermitted-project",
          category: "ORTHODOX_WEDDING",
          status: "PUBLISHED",
          clientPermissionGranted: false,
          titleEn: "Secret Wedding",
        },
      ],
    });

    expect(portResult.validCount).toBe(0);
    expect(portResult.errors[0]?.message).toContain("clientPermissionGranted");
  });

  it("parses CSV text into row objects", () => {
    const rows = parseCsvToObjects(
      "slug,titleEn\nsvc-one,Service One\nsvc-two,Service Two"
    );
    expect(rows).toEqual([
      { slug: "svc-one", titleEn: "Service One" },
      { slug: "svc-two", titleEn: "Service Two" },
    ]);
  });
});

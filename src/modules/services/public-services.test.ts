// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import {
  buildBreadcrumbListJsonLd,
  buildFaqPageJsonLd,
} from "@/modules/seo/jsonld";

const { mockRevalidatePath, mockFindFirst } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
  mockFindFirst: vi.fn(),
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
      role: "CONTENT_ADMIN",
      isActive: true,
      mustChangePassword: false,
    },
  })),
}));

vi.mock("@/lib/db", () => ({
  db: {
    adminUser: {
      findUnique: vi.fn(async () => ({
        id: "admin-1",
        email: "admin@example.com",
        name: "Admin",
        role: "CONTENT_ADMIN",
        isActive: true,
        mustChangePassword: false,
        totpEnabled: false,
      })),
    },
    service: {
      findFirst: mockFindFirst,
      findUnique: vi.fn(async () => null),
      create: vi.fn(async ({ data }) => ({ id: "svc-1", ...data })),
      update: vi.fn(async ({ data }) => ({ id: "svc-1", ...data })),
    },
    serviceTranslation: {
      upsert: vi.fn(async () => ({})),
    },
    serviceCategory: {
      findUnique: vi.fn(async () => ({ slug: "orthodox-weddings" })),
    },
    auditLog: {
      create: vi.fn(async () => ({ id: "audit-1" })),
    },
  },
}));

import { getServiceBySlug } from "./public-services";
import { saveServiceAction } from "./actions";

describe("Public services queries, revalidation & JSON-LD", () => {
  it("returns null for unpublished or missing services (triggering notFound)", async () => {
    mockFindFirst.mockResolvedValueOnce(null);
    const result = await getServiceBySlug(
      "orthodox-weddings",
      "unpublished-draft",
      "en"
    );
    expect(result).toBeNull();
    expect(mockFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: "PUBLISHED",
          deletedAt: null,
        }),
      })
    );
  });

  it("triggers on-demand revalidation across all locales when admin saves/publishes a service", async () => {
    mockRevalidatePath.mockClear();

    const res = await saveServiceAction({
      categoryId: "cat-1",
      slug: "teklil-planning",
      order: 1,
      isFeatured: true,
      heroImage: "",
      photos: [],
      status: "PUBLISHED",
      translations: {
        en: {
          title: "Teklil Planning",
          summary: "Summary",
          descriptionHtml: "<p>Details</p>",
          inclusions: ["Coordination"],
          processSteps: [],
          faqs: [],
          inquiryLabel: "Inquire",
        },
        am: {
          title: "",
          summary: "",
          descriptionHtml: "",
          inclusions: [],
          processSteps: [],
          faqs: [],
          inquiryLabel: "",
        },
        om: {
          title: "",
          summary: "",
          descriptionHtml: "",
          inclusions: [],
          processSteps: [],
          faqs: [],
          inquiryLabel: "",
        },
      },
    });

    expect(res.ok).toBe(true);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/en/services");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/am/services");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/om/services");
    expect(mockRevalidatePath).toHaveBeenCalledWith(
      "/en/services/orthodox-weddings/teklil-planning"
    );
    expect(mockRevalidatePath).toHaveBeenCalledWith(
      "/en/orthodox-celebrations"
    );
  });

  it("builds valid BreadcrumbList and FAQPage JSON-LD", () => {
    const bc = buildBreadcrumbListJsonLd([
      { name: "Home", url: "https://example.com/en" },
      { name: "Services", url: "https://example.com/en/services" },
    ]);
    expect(bc["@type"]).toBe("BreadcrumbList");
    expect(bc.itemListElement).toHaveLength(2);

    const faq = buildFaqPageJsonLd([
      { question: "When to book?", answer: "Early." },
    ]);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity[0]?.name).toBe("When to book?");
  });
});

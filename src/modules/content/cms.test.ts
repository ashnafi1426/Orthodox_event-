// @vitest-environment node
import { describe, expect, it, vi, beforeEach } from "vitest";
import { sanitizeRichTextHtml, slugify } from "./sanitize";

const mockAuthState = vi.hoisted(() => ({
  user: {
    id: "admin-1",
    email: "admin@example.com",
    name: "Test Admin",
    role: "CONTENT_ADMIN" as
      "SUPER_ADMIN" | "CONTENT_ADMIN" | "PORTFOLIO_MANAGER" | "INQUIRY_MANAGER",
    isActive: true,
    mustChangePassword: false,
    totpEnabled: false,
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/modules/auth/auth", () => ({
  auth: vi.fn(async () => ({ user: mockAuthState.user })),
  signOut: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    adminUser: {
      findUnique: vi.fn(async () => mockAuthState.user),
    },
    page: {
      findUnique: vi.fn(async (): Promise<unknown> => null),
      findFirst: vi.fn(async (): Promise<unknown> => null),
      create: vi.fn(async ({ data }) => ({ id: "page-1", ...data })),
      update: vi.fn(async ({ data }) => ({ id: "page-1", ...data })),
    },
    pageTranslation: {
      deleteMany: vi.fn(async () => ({ count: 0 })),
      upsert: vi.fn(async () => ({})),
    },
    portfolioProject: {
      create: vi.fn(async ({ data }) => ({ id: "proj-1", ...data })),
      update: vi.fn(async ({ data }) => ({ id: "proj-1", ...data })),
    },
    projectTranslation: {
      deleteMany: vi.fn(async () => ({ count: 0 })),
      upsert: vi.fn(async () => ({})),
    },
    projectMedia: {
      deleteMany: vi.fn(async () => ({})),
      createMany: vi.fn(async () => ({})),
    },
    testimonial: {
      create: vi.fn(async ({ data }) => ({ id: "testi-1", ...data })),
    },
    testimonialTranslation: {
      deleteMany: vi.fn(async () => ({ count: 0 })),
      upsert: vi.fn(async () => ({})),
    },
    siteSetting: {
      findUnique: vi.fn(async (): Promise<unknown> => null),
      upsert: vi.fn(async () => ({})),
    },
    auditLog: {
      create: vi.fn(async () => ({ id: "audit-1" })),
    },
  },
}));

import { db } from "@/lib/db";
import {
  saveInterfaceTextAction,
  savePageAction,
  saveTestimonialAction,
  saveSiteSettingAction,
} from "./actions";
import { savePortfolioProjectAction } from "@/modules/portfolio/actions";

describe("Rich text sanitization & slugify", () => {
  it("strips scripts, event handlers, iframes, and javascript: links while preserving Ge'ez and safe HTML", () => {
    const dirty =
      '<h2>አበበ ጌታቸው</h2><p onclick="alert(1)">Welcome</p><script>alert("xss")</script><a href="javascript:evil()">Bad</a><a href="https://example.com">Good</a><img src="https://res.cloudinary.com/demo/a.jpg" onerror="evil()" />';
    const clean = sanitizeRichTextHtml(dirty);

    expect(clean).toContain("<h2>አበበ ጌታቸው</h2>");
    expect(clean).toContain("<p>Welcome</p>");
    expect(clean).toContain('href="https://example.com"');
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
  });

  it("generates clean slugs", () => {
    expect(slugify("Orthodox Wedding — Teklil & Melsi")).toBe(
      "orthodox-wedding-teklil-melsi"
    );
  });
});

describe("CMS actions RBAC & validation", () => {
  beforeEach(() => {
    mockAuthState.user.role = "CONTENT_ADMIN";
  });

  it("allows CONTENT_ADMIN to save a Page and sanitizes HTML", async () => {
    const res = await savePageAction({
      key: "about",
      slug: "about",
      status: "PUBLISHED",
      sections: {},
      translations: {
        en: {
          title: "About Us",
          bodyHtml: "<p>Hello</p><script>bad()</script>",
          seoTitle: "",
          seoDescription: "",
          ogImage: "",
        },
        am: {
          title: "",
          bodyHtml: "",
          seoTitle: "",
          seoDescription: "",
          ogImage: "",
        },
        om: {
          title: "",
          bodyHtml: "",
          seoTitle: "",
          seoDescription: "",
          ogImage: "",
        },
      },
    });
    expect(res.ok).toBe(true);
  });

  it("blocks CONTENT_ADMIN from accessing portfolio or settings", async () => {
    await expect(
      savePortfolioProjectAction({
        slug: "test-proj",
        category: "ORTHODOX_WEDDING",
        eventDate: "",
        location: "",
        status: "DRAFT",
        isFeatured: false,
        clientPermissionGranted: false,
        permissionNote: "",
        mediaIds: [],
        translations: {
          en: {
            title: "Test",
            descriptionHtml: "",
            concept: "",
            servicesProvidedText: "",
          } as never,
          am: {
            title: "",
            descriptionHtml: "",
            concept: "",
            servicesProvidedText: "",
          } as never,
          om: {
            title: "",
            descriptionHtml: "",
            concept: "",
            servicesProvidedText: "",
          } as never,
        },
      } as never)
    ).rejects.toThrow("FORBIDDEN");

    await expect(
      saveSiteSettingAction("settings", "contact", { email: "a@b.com" })
    ).rejects.toThrow("FORBIDDEN");
  });

  it("blocks publishing PortfolioProject without clientPermissionGranted", async () => {
    mockAuthState.user.role = "PORTFOLIO_MANAGER";
    const res = await savePortfolioProjectAction({
      slug: "addis-wedding",
      category: "ORTHODOX_WEDDING",
      eventDate: "",
      location: "Addis Ababa",
      status: "PUBLISHED",
      isFeatured: false,
      clientPermissionGranted: false,
      permissionNote: "",
      mediaIds: [],
      translations: {
        en: {
          title: "Addis Wedding",
          descriptionHtml: "<p>Details</p>",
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

    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/client permission/i);
  });

  it("blocks approving Testimonial without consentGiven", async () => {
    const res = await saveTestimonialAction({
      authorName: "Dawit",
      eventType: "Wedding",
      approved: true,
      consentGiven: false,
      order: 1,
      translations: {
        en: { quote: "Wonderful.", location: "Addis" },
        am: { quote: "", location: "" },
        om: { quote: "", location: "" },
      },
    });

    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/consent/i);
  });
});

describe("Pages, settings and website texts edited by staff", () => {
  const page = (over: object) => ({
    key: "our-choir",
    slug: "our-choir",
    status: "PUBLISHED" as const,
    sections: {},
    translations: {
      en: {
        title: "Our Choir",
        bodyHtml: "<p>Hello</p>",
        seoTitle: "",
        seoDescription: "",
        ogImage: "",
      },
      am: {
        title: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
        ogImage: "",
      },
      om: {
        title: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
        ogImage: "",
      },
    },
    ...over,
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.user.role = "CONTENT_ADMIN";
  });

  it("does not let a new page take the address of a built-in page", async () => {
    const res = await savePageAction(
      page({ slug: "weddings" }) as Parameters<typeof savePageAction>[0]
    );
    expect(res.ok).toBe(false);
    expect(db.page.create).not.toHaveBeenCalled();
  });

  it("rejects setting keys that do not belong to the module", async () => {
    mockAuthState.user.role = "SUPER_ADMIN";
    await expect(
      saveSiteSettingAction("seo", "contact", { email: "a@b.co" })
    ).rejects.toThrow("FORBIDDEN");
    expect(db.siteSetting.upsert).not.toHaveBeenCalled();
  });

  it("saves a changed website text for one language only", async () => {
    mockAuthState.user.role = "SUPER_ADMIN";
    const res = await saveInterfaceTextAction({
      key: "common.learnMore",
      values: { en: "Read more", am: "", om: "" },
    });
    expect(res.ok).toBe(true);
    expect(db.siteSetting.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: {
          key: "i18n_overrides",
          value: { en: { "common.learnMore": "Read more" }, am: {}, om: {} },
        },
      })
    );
  });

  it("rejects unknown texts and broken placeholders", async () => {
    mockAuthState.user.role = "SUPER_ADMIN";
    const unknown = await saveInterfaceTextAction({
      key: "common.nope",
      values: { en: "x", am: "", om: "" },
    });
    const broken = await saveInterfaceTextAction({
      key: "footer.copyright",
      values: { en: "All rights reserved", am: "", om: "" },
    });
    expect([unknown.ok, broken.ok]).toEqual([false, false]);
    expect(db.siteSetting.upsert).not.toHaveBeenCalled();
  });
});

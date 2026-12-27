// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildServiceTranslation,
  syncWebsiteContent,
} from "../../../prisma/content/sync";
import { PAGE_HTML, PAGE_TITLES } from "../../../prisma/content/pages";
import { RESOURCES } from "../../../prisma/content/resources";
import { SERVICE_CATEGORIES, SERVICES } from "../../../prisma/content/services";
import { sanitizeRichTextHtml } from "./sanitize";

const mocks = vi.hoisted(() => ({
  blogFindMany: vi.fn(async (): Promise<unknown[]> => []),
  blogFindFirst: vi.fn(async (): Promise<unknown> => null),
}));

vi.mock("@/lib/db", () => ({
  db: {
    blogPost: { findMany: mocks.blogFindMany, findFirst: mocks.blogFindFirst },
  },
}));

import { toExternalUrl } from "./placeholder";
import { toPublicCmsPage } from "./public-pages";
import {
  getPublicResourceBySlug,
  getPublicResourcesList,
} from "./public-resources";
import { toPublicSiteSettings } from "./site-settings";

describe("Public site settings", () => {
  it("never exposes placeholder values and only accepts a valid GA4 ID", () => {
    const s = toPublicSiteSettings(
      [
        {
          key: "contact",
          value: { phone: "[PLACEHOLDER – phone]", email: " hi@example.com " },
        },
        {
          key: "social",
          value: {
            instagram: "instagram.com/x",
            facebook: "[PLACEHOLDER – url]",
            tiktok: "javascript:alert(1)",
          },
        },
        { key: "analytics", value: { ga4Id: "G-1'); alert(1)" } },
        { key: "footer", value: { description: "English text" } },
        { key: "budget_ranges", value: { items: ["A", " A ", "", 5, "B"] } },
      ],
      "am"
    );
    expect(s.phone).toBe("");
    expect(s.email).toBe("hi@example.com");
    expect(s.instagram).toBe("https://instagram.com/x");
    expect(s.facebook).toBeNull();
    expect(s.tiktok).toBeNull();
    expect(s.ga4Id).toBe("");
    expect(s.footerDescription).toBe("");
    expect(s.budgetRanges).toEqual(["A", "B"]);
  });

  it("accepts only web addresses as links", () => {
    expect(toExternalUrl("https://t.me/x")).toBe("https://t.me/x");
    expect(toExternalUrl("not a url")).toBeNull();
  });
});

describe("CMS page content", () => {
  const row = {
    key: "about",
    slug: "about",
    sections: { heroImage: "https://evil.example/x.png" },
    translations: [
      {
        locale: "en" as const,
        title: "About",
        body: { html: "<p>Hi</p><script>x()</script>" },
        seoTitle: "EN title",
        seoDescription: null,
        ogImage: null,
      },
      {
        locale: "am" as const,
        title: "ስለ እኛ",
        body: { html: "<p>[PLACEHOLDER – text]</p>" },
        seoTitle: null,
        seoDescription: null,
        ogImage: null,
      },
    ],
  };

  it("falls back to English for draft text and cleans the HTML", () => {
    const page = toPublicCmsPage(row, "am");
    expect(page.title).toBe("ስለ እኛ");
    expect(page.html).toBe("<p>Hi</p>");
    expect(page.seoTitle).toBe("");
    expect(page.heroImage).toBe("");
  });
});

describe("Resources", () => {
  const post = (slug: string, html: string) => ({
    id: slug,
    slug,
    kind: "GUIDE",
    coverImage: null,
    publishedAt: null,
    category: { slug: "c", translations: [] },
    translations: [{ locale: "en", title: slug, excerpt: "", body: { html } }],
  });

  beforeEach(() => vi.clearAllMocks());

  it("hides guides that still wait for review", async () => {
    mocks.blogFindMany.mockResolvedValue([
      post("ready", "<p>Text</p>"),
      post("draft", "<p>[PLACEHOLDER – review]</p>"),
    ]);
    const list = await getPublicResourcesList("en");
    expect(list.map((r) => r.slug)).toEqual(["ready"]);

    mocks.blogFindFirst.mockResolvedValue(
      post("draft", "<p>[PLACEHOLDER – review]</p>")
    );
    expect(await getPublicResourceBySlug("draft", "en")).toBeNull();
  });
});

describe("Starting content", () => {
  it("covers the five service categories of the brief in three languages", () => {
    expect(SERVICE_CATEGORIES).toHaveLength(5);
    expect(new Set(SERVICES.map((s) => s.slug)).size).toBe(SERVICES.length);
    for (const cat of SERVICE_CATEGORIES) {
      expect(
        SERVICES.filter((s) => s.category === cat.slug).length
      ).toBeGreaterThanOrEqual(5);
    }
  });

  it("has complete texts and clean HTML", () => {
    for (const service of SERVICES) {
      const category = SERVICE_CATEGORIES.find(
        (c) => c.slug === service.category
      )!;
      for (const locale of ["en", "am", "om"] as const) {
        const t = buildServiceTranslation(service, category, locale);
        expect(t.inclusions.length, service.slug).toBeGreaterThanOrEqual(4);
        expect(sanitizeRichTextHtml(t.description)).toBe(t.description);
      }
    }
    for (const r of RESOURCES) {
      for (const [, , html] of Object.values(r.text)) {
        expect(sanitizeRichTextHtml(html), r.slug).toBe(html);
      }
    }
    expect(PAGE_TITLES).toHaveLength(11);
    expect(Object.keys(PAGE_HTML)).toEqual(["privacy", "terms"]);
  });

  it("does not touch text that staff have edited", async () => {
    const updates: string[] = [];
    const table = (name: string) =>
      new Proxy(
        {},
        {
          get: (_t, method: string) => async (args: { data?: unknown }) => {
            if (method === "update" || method === "updateMany") {
              updates.push(`${name}:${JSON.stringify(args.data)}`);
            }
            const own = {
              id: name,
              slug: "x",
              summary: "Our own words",
              description: "<p>Our own words</p>",
              body: { html: "<p>Our own words</p>" },
              excerpt: "Our own words",
            };
            return {
              ...own,
              heroImage: null,
              deletedAt: null,
              category: { slug: "orthodox-weddings" },
              translations: ["en", "am", "om"].map((locale) => ({
                ...own,
                locale,
              })),
            };
          },
        }
      );
    const fake = new Proxy({}, { get: (_t, name: string) => table(name) });
    await syncWebsiteContent(fake as Parameters<typeof syncWebsiteContent>[0]);
    expect(updates.filter((u) => !u.startsWith("serviceCategory:"))).toEqual(
      []
    );
  });
});

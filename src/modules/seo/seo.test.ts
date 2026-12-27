import { beforeEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import {
  getStoredConsent,
  setStoredConsent,
  trackEvent,
} from "@/lib/analytics";
import { buildArticleJsonLd, buildServiceJsonLd } from "./jsonld";
import { buildLocalizedMetadata } from "./metadata";

const mockGetPublishedServiceParams = vi.fn();
const mockGetPublicPortfolioSlugs = vi.fn();
const mockBlogFindMany = vi.fn();
const mockTplFindMany = vi.fn();

vi.mock("@/modules/services/public-services", () => ({
  getPublishedServiceParams: () => mockGetPublishedServiceParams(),
}));

vi.mock("@/modules/portfolio/public-portfolio", () => ({
  getPublicPortfolioSlugs: () => mockGetPublicPortfolioSlugs(),
}));

const mockPageFindMany = vi.fn(async (): Promise<unknown[]> => []);
const mockPageFindFirst = vi.fn(async (): Promise<unknown> => null);

vi.mock("@/lib/db", () => ({
  db: {
    page: {
      findMany: () => mockPageFindMany(),
      findFirst: () => mockPageFindFirst(),
    },
    blogPost: {
      findMany: (...args: unknown[]) => mockBlogFindMany(...args),
    },
    invitationTemplate: {
      findMany: (...args: unknown[]) => mockTplFindMany(...args),
    },
  },
}));

describe("SEO metadata & hreflang", () => {
  it("builds canonical, hreflang alternates with x-default, and OG/Twitter cards", () => {
    const meta = buildLocalizedMetadata({
      locale: "am",
      pathname: "/weddings",
      title: "Weddings | SEPHÉLIA",
      description: "Orthodox wedding planning",
    });

    expect(meta.alternates?.canonical).toBe("/am/weddings");
    expect(meta.alternates?.languages).toEqual({
      en: "/en/weddings",
      am: "/am/weddings",
      om: "/om/weddings",
      "x-default": "/en/weddings",
    });
    expect(meta.openGraph?.title).toBe("Weddings | SEPHÉLIA");
    expect(meta.twitter?.title).toBe("Weddings | SEPHÉLIA");
  });
});

describe("robots.txt & sitemap.xml", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("disallows /admin, /api, /invite, and /i in robots.txt", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rules?.disallow).toEqual([
      "/admin",
      "/api",
      "/invite",
      "/*/invite/",
      "/i/",
    ]);
  });

  it("generates sitemap with all 3 locales and excludes /admin and /invite", async () => {
    mockGetPublishedServiceParams.mockResolvedValue([
      { category: "orthodox-weddings", slug: "full-planning" },
    ]);
    mockGetPublicPortfolioSlugs.mockResolvedValue(["approved-wedding"]);
    mockBlogFindMany.mockResolvedValue([
      {
        slug: "orthodox-wedding-planning-guide",
        updatedAt: new Date(),
        translations: [
          { locale: "en", title: "Guide", body: { html: "<p>Text</p>" } },
        ],
      },
      {
        slug: "waiting-for-review",
        updatedAt: new Date(),
        translations: [
          {
            locale: "en",
            title: "Traditions",
            body: { html: "<p>[PLACEHOLDER – review]</p>" },
          },
        ],
      },
    ]);
    const pageRow = (key: string, html: string) => ({
      key,
      slug: key,
      sections: [],
      updatedAt: new Date(),
      translations: [{ locale: "en", title: key, body: { html } }],
    });
    mockPageFindFirst.mockResolvedValue(pageRow("privacy", "<p>Policy</p>"));
    mockPageFindMany.mockResolvedValue([
      pageRow("our-choir", "<p>Choir</p>"),
      pageRow("empty-page", ""),
    ]);
    mockTplFindMany.mockResolvedValue([
      { slug: "teklil-royal-ivory", updatedAt: new Date() },
    ]);

    const { default: sitemap } = await import("@/app/sitemap");
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith("/en"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/am/weddings"))).toBe(true);
    expect(
      urls.some((u) =>
        u.endsWith("/om/resources/orthodox-wedding-planning-guide")
      )
    ).toBe(true);
    expect(
      urls.some((u) => u.endsWith("/en/invitations/teklil-royal-ivory"))
    ).toBe(true);
    expect(urls.some((u) => u.endsWith("/am/privacy"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/om/our-choir"))).toBe(true);
    expect(urls.some((u) => u.includes("empty-page"))).toBe(false);
    expect(urls.some((u) => u.includes("waiting-for-review"))).toBe(false);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
    expect(urls.some((u) => u.includes("/invite/"))).toBe(false);
  });
});

describe("JSON-LD builders", () => {
  it("builds Article and Service structured data", () => {
    const article = buildArticleJsonLd({
      headline: "Orthodox Wedding Guide",
      description: "Step-by-step guide",
      url: "https://sephelia.com/en/resources/guide",
    });
    expect(article["@type"]).toBe("Article");

    const service = buildServiceJsonLd({
      name: "Full Wedding Planning",
      category: "Orthodox Weddings",
      url: "https://sephelia.com/en/services/orthodox-weddings/full",
    });
    expect(service["@type"]).toBe("Service");
  });
});

describe("GA4 analytics consent gating", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.gtag = vi.fn();
  });

  it("never emits analytics events before explicit consent", () => {
    expect(getStoredConsent()).toBe("unknown");
    trackEvent("cta_click", { button: "hero" });
    expect(window.gtag).not.toHaveBeenCalled();

    setStoredConsent("denied");
    trackEvent("whatsapp_click");
    expect(window.gtag).not.toHaveBeenCalled();

    setStoredConsent("granted");
    trackEvent("inquiry_submitted", { type: "WEDDING" });
    expect(window.gtag).toHaveBeenCalledWith("event", "inquiry_submitted", {
      type: "WEDDING",
    });
  });
});

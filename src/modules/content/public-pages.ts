import type { Metadata } from "next";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { isUsableImageUrl } from "@/lib/image-url";
import type { AppLocale } from "@/modules/i18n/routing";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { isBuiltInPageKey, RESERVED_PAGE_SLUGS } from "./page-keys";
import { isRealText, realTextOrEmpty } from "./placeholder";
import { sanitizeRichTextHtml } from "./sanitize";

export interface PublicCmsPage {
  key: string;
  slug: string;
  title: string;
  /** Sanitized HTML, or an empty string when there is nothing publishable. */
  html: string;
  /** SEO values are taken from the visitor's own language only. */
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  heroImage: string;
}

interface PageRecord {
  key: string;
  slug: string;
  sections: unknown;
  translations: Array<{
    locale: AppLocale;
    title: string;
    body: unknown;
    seoTitle: string | null;
    seoDescription: string | null;
    ogImage: string | null;
  }>;
}

function safeImage(value: unknown): string {
  const src = realTextOrEmpty(value);
  return isUsableImageUrl(src) ? src : "";
}

function bodyHtml(body: unknown): string {
  const html = (body as { html?: unknown } | null)?.html;
  if (!isRealText(html)) return "";
  const clean = sanitizeRichTextHtml(html);
  return clean.replace(/<(?!img)[^>]*>|&nbsp;/g, "").trim() ? clean : "";
}

export function toPublicCmsPage(
  page: PageRecord,
  locale: AppLocale
): PublicCmsPage {
  const own = page.translations.find((t) => t.locale === locale);
  const en = page.translations.find((t) => t.locale === "en");
  const sections = (page.sections as { heroImage?: unknown } | null) ?? {};

  return {
    key: page.key,
    slug: page.slug,
    title: realTextOrEmpty(own?.title) || realTextOrEmpty(en?.title),
    html: bodyHtml(own?.body) || bodyHtml(en?.body),
    seoTitle: realTextOrEmpty(own?.seoTitle),
    seoDescription: realTextOrEmpty(own?.seoDescription),
    ogImage: realTextOrEmpty(own?.ogImage) || realTextOrEmpty(en?.ogImage),
    heroImage: safeImage(sections.heroImage),
  };
}

const fetchCachedPageByKey = unstable_cache(
  async (key: string) =>
    db.page
      .findFirst({
        where: { key, status: "PUBLISHED", deletedAt: null },
        include: { translations: true },
      })
      .catch(() => null),
  ["public-cms-page-by-key"],
  { revalidate: 300, tags: [CACHE_TAGS.pages] }
);

const fetchCachedPageBySlug = unstable_cache(
  async (slug: string) =>
    db.page
      .findFirst({
        where: { slug, status: "PUBLISHED", deletedAt: null },
        include: { translations: true },
      })
      .catch(() => null),
  ["public-cms-page-by-slug"],
  { revalidate: 300, tags: [CACHE_TAGS.pages] }
);

/** Published CMS content for a built-in page, or null. Deduplicated per request. */
export const getCmsPage = cache(
  async (key: string, locale: AppLocale): Promise<PublicCmsPage | null> => {
    let page = null;
    try {
      page = await fetchCachedPageByKey(key);
    } catch {
      page = await db.page
        .findFirst({
          where: { key, status: "PUBLISHED", deletedAt: null },
          include: { translations: true },
        })
        .catch(() => null);
    }
    return page ? toPublicCmsPage(page, locale) : null;
  }
);

/** A published page created by staff that has no dedicated route. */
export const getCustomPageBySlug = cache(
  async (slug: string, locale: AppLocale): Promise<PublicCmsPage | null> => {
    if (RESERVED_PAGE_SLUGS.has(slug)) return null;
    let page = null;
    try {
      page = await fetchCachedPageBySlug(slug);
    } catch {
      page = await db.page.findFirst({
        where: { slug, status: "PUBLISHED", deletedAt: null },
        include: { translations: true },
      });
    }
    if (!page || isBuiltInPageKey(page.key)) return null;
    const result = toPublicCmsPage(page, locale);
    return result.title && result.html ? result : null;
  }
);

export async function getCustomPageSlugs(): Promise<
  Array<{ slug: string; updatedAt: Date }>
> {
  const pages = await db.page.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    include: { translations: true },
  });
  return pages
    .filter((p) => {
      if (isBuiltInPageKey(p.key) || RESERVED_PAGE_SLUGS.has(p.slug)) {
        return false;
      }
      const page = toPublicCmsPage(p, "en");
      return Boolean(page.title && page.html);
    })
    .map((p) => ({ slug: p.slug, updatedAt: p.updatedAt }));
}

/** Page metadata: values edited in Admin → Pages win over the built-in text. */
export async function buildCmsPageMetadata(input: {
  key: string;
  locale: AppLocale;
  pathname: string;
  title: string;
  description: string;
}): Promise<Metadata> {
  const page = await getCmsPage(input.key, input.locale);
  return buildLocalizedMetadata({
    locale: input.locale,
    pathname: input.pathname,
    title: page?.seoTitle || input.title,
    description: page?.seoDescription || input.description,
    ogImage: page?.ogImage || undefined,
  });
}

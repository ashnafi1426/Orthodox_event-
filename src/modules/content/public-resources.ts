import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import type { BlogKind } from "@/generated/prisma/client";
import { getLocalized } from "@/modules/i18n/localized";
import type { AppLocale } from "@/modules/i18n/routing";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";
import { isRealText } from "@/modules/content/placeholder";

type ResourceTranslation = {
  locale: AppLocale;
  title: string;
  excerpt: string | null;
  body: unknown;
};

function isReady(t: ResourceTranslation): boolean {
  const html = (t.body as { html?: unknown } | null)?.html;
  return (
    isRealText(t.title) &&
    isRealText(html) &&
    (!t.excerpt?.trim() || isRealText(t.excerpt))
  );
}

/** Translations that are finished. Texts still waiting for review stay hidden. */
function readyTranslations<T extends ResourceTranslation>(rows: T[]): T[] {
  return rows.filter(isReady);
}

/** False while every translation is empty or still marked as unfinished. */
export function isResourceReadable(rows: ResourceTranslation[]): boolean {
  return rows.some(isReady);
}

/** Published guides that have finished text, for the sitemap. */
export async function getPublicResourceSlugs() {
  const posts = await db.blogPost.findMany({
    where: { deletedAt: null, status: "PUBLISHED" },
    include: { translations: true },
  });
  return posts
    .filter((p) => readyTranslations(p.translations).length > 0)
    .map((p) => ({ slug: p.slug, updatedAt: p.updatedAt }));
}

function toLocaleMap<T extends { locale: AppLocale }>(
  translations: T[]
): Partial<Record<AppLocale, T>> {
  const map: Partial<Record<AppLocale, T>> = {};
  for (const t of translations) {
    map[t.locale] = t;
  }
  return map;
}

export function extractTocAndReadingTime(html: string): {
  headings: Array<{ id: string; text: string; level: number }>;
  readingTimeMinutes: number;
  htmlWithAnchors: string;
} {
  const headings: Array<{ id: string; text: string; level: number }> = [];
  let idx = 0;

  const htmlWithAnchors = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, levelStr, attrs, inner) => {
      const text = inner.replace(/<[^>]+>/g, "").trim();
      const id = `sec-${++idx}`;
      headings.push({ id, text, level: Number(levelStr) });
      return `<h${levelStr}${attrs} id="${id}">${inner}</h${levelStr}>`;
    }
  );

  const plainText = html.replace(/<[^>]+>/g, " ").trim();
  const words = plainText ? plainText.split(/\s+/).length : 0;
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 200));

  return { headings, readingTimeMinutes, htmlWithAnchors };
}

export function extractFaqsFromHtml(
  html: string
): Array<{ question: string; answer: string }> {
  const faqs: Array<{ question: string; answer: string }> = [];
  const regex = /<h[23][^>]*>([\s\S]*?)<\/h[23]>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const q = (match[1] ?? "").replace(/<[^>]+>/g, "").trim();
    const a = (match[2] ?? "").replace(/<[^>]+>/g, "").trim();
    if (q && a) {
      faqs.push({ question: q, answer: a });
    }
  }
  return faqs;
}

function formatIsoDate(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string"
    ? value.slice(0, 10)
    : value.toISOString().slice(0, 10);
}

const fetchCachedResourcesPosts = unstable_cache(
  async (kind: BlogKind | null) =>
    db.blogPost.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        ...(kind ? { kind } : {}),
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "asc" }],
      include: {
        translations: true,
        category: { include: { translations: true } },
      },
    }),
  ["public-resources-list"],
  { revalidate: 120, tags: [CACHE_TAGS.blog] }
);

export async function getPublicResourcesList(
  locale: AppLocale,
  kind?: BlogKind | null
) {
  let posts;
  try {
    posts = await fetchCachedResourcesPosts(kind ?? null);
  } catch {
    posts = await db.blogPost.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        ...(kind ? { kind } : {}),
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "asc" }],
      include: {
        translations: true,
        category: { include: { translations: true } },
      },
    });
  }

  return posts.flatMap((post) => {
    const ready = readyTranslations(post.translations);
    if (ready.length === 0) return [];
    const tr = getLocalized(toLocaleMap(ready), locale).value;
    const catTr = getLocalized(
      toLocaleMap(post.category.translations),
      locale
    ).value;
    return {
      id: post.id,
      slug: post.slug,
      kind: post.kind,
      coverImage: post.coverImage,
      publishedAt: formatIsoDate(post.publishedAt),
      categoryTitle: catTr?.title ?? post.category.slug,
      title: tr?.title ?? post.slug,
      excerpt: tr?.excerpt ?? "",
    };
  });
}

const fetchCachedResourceBySlug = unstable_cache(
  async (slug: string) => {
    const post = await db.blogPost.findFirst({
      where: {
        slug,
        deletedAt: null,
        status: "PUBLISHED",
      },
      include: {
        translations: true,
        category: { include: { translations: true } },
      },
    });
    if (!post) return null;
    const relatedRaw = await db.blogPost.findMany({
      where: {
        id: { not: post.id },
        deletedAt: null,
        status: "PUBLISHED",
      },
      orderBy: { publishedAt: "desc" },
      include: { translations: true },
    });
    return { post, relatedRaw };
  },
  ["public-resource-by-slug"],
  { revalidate: 120, tags: [CACHE_TAGS.blog] }
);

export async function getPublicResourceBySlug(slug: string, locale: AppLocale) {
  let fetched = null;
  try {
    fetched = await fetchCachedResourceBySlug(slug);
  } catch {
    const post = await db.blogPost.findFirst({
      where: {
        slug,
        deletedAt: null,
        status: "PUBLISHED",
      },
      include: {
        translations: true,
        category: { include: { translations: true } },
      },
    });
    if (post) {
      const relatedRaw = await db.blogPost.findMany({
        where: {
          id: { not: post.id },
          deletedAt: null,
          status: "PUBLISHED",
        },
        orderBy: { publishedAt: "desc" },
        include: { translations: true },
      });
      fetched = { post, relatedRaw };
    }
  }

  const post = fetched?.post ?? null;
  const ready = post ? readyTranslations(post.translations) : [];
  if (!post || ready.length === 0) return null;

  const tr = getLocalized(toLocaleMap(ready), locale).value;
  const catTr = getLocalized(
    toLocaleMap(post.category.translations),
    locale
  ).value;

  const rawHtml = ((tr?.body as { html?: string }) ?? {}).html ?? "";
  const sanitizedHtml = sanitizeRichTextHtml(rawHtml);
  const { headings, readingTimeMinutes, htmlWithAnchors } =
    extractTocAndReadingTime(sanitizedHtml);
  const faqs = post.kind === "FAQ" ? extractFaqsFromHtml(sanitizedHtml) : [];

  const relatedRaw = fetched?.relatedRaw ?? [];

  return {
    id: post.id,
    slug: post.slug,
    kind: post.kind,
    coverImage: post.coverImage,
    publishedAt: formatIsoDate(post.publishedAt),
    categoryTitle: catTr?.title ?? post.category.slug,
    title: tr?.title ?? post.slug,
    excerpt: tr?.excerpt ?? "",
    seoTitle: tr?.seoTitle || tr?.title || post.slug,
    seoDescription: tr?.seoDescription || tr?.excerpt || "",
    html: htmlWithAnchors,
    headings,
    readingTimeMinutes,
    faqs,
    related: relatedRaw
      .map((r) => ({ ...r, translations: readyTranslations(r.translations) }))
      .filter((r) => r.translations.length > 0)
      .slice(0, 3)
      .map((r) => {
        const rt = getLocalized(toLocaleMap(r.translations), locale).value;
        return {
          id: r.id,
          slug: r.slug,
          kind: r.kind,
          title: rt?.title ?? r.slug,
          excerpt: rt?.excerpt ?? "",
        };
      }),
  };
}

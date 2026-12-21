import { db } from "@/lib/db";
import type { BlogKind } from "@/generated/prisma/client";
import { getLocalized } from "@/modules/i18n/localized";
import type { AppLocale } from "@/modules/i18n/routing";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";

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

export async function getPublicResourcesList(
  locale: AppLocale,
  kind?: BlogKind | null
) {
  const posts = await db.blogPost.findMany({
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

  return posts.map((post) => {
    const tr = getLocalized(toLocaleMap(post.translations), locale).value;
    const catTr = getLocalized(
      toLocaleMap(post.category.translations),
      locale
    ).value;
    return {
      id: post.id,
      slug: post.slug,
      kind: post.kind,
      coverImage: post.coverImage,
      publishedAt: post.publishedAt
        ? post.publishedAt.toISOString().slice(0, 10)
        : null,
      categoryTitle: catTr?.title ?? post.category.slug,
      title: tr?.title ?? post.slug,
      excerpt: tr?.excerpt ?? "",
    };
  });
}

export async function getPublicResourceBySlug(slug: string, locale: AppLocale) {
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

  const tr = getLocalized(toLocaleMap(post.translations), locale).value;
  const catTr = getLocalized(
    toLocaleMap(post.category.translations),
    locale
  ).value;

  const rawHtml = ((tr?.body as { html?: string }) ?? {}).html ?? "";
  const sanitizedHtml = sanitizeRichTextHtml(rawHtml);
  const { headings, readingTimeMinutes, htmlWithAnchors } =
    extractTocAndReadingTime(sanitizedHtml);
  const faqs = post.kind === "FAQ" ? extractFaqsFromHtml(sanitizedHtml) : [];

  const relatedRaw = await db.blogPost.findMany({
    where: {
      id: { not: post.id },
      deletedAt: null,
      status: "PUBLISHED",
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
    include: { translations: true },
  });

  return {
    id: post.id,
    slug: post.slug,
    kind: post.kind,
    coverImage: post.coverImage,
    publishedAt: post.publishedAt
      ? post.publishedAt.toISOString().slice(0, 10)
      : null,
    categoryTitle: catTr?.title ?? post.category.slug,
    title: tr?.title ?? post.slug,
    excerpt: tr?.excerpt ?? "",
    seoTitle: tr?.seoTitle || tr?.title || post.slug,
    seoDescription: tr?.seoDescription || tr?.excerpt || "",
    html: htmlWithAnchors,
    headings,
    readingTimeMinutes,
    faqs,
    related: relatedRaw.map((r) => {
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

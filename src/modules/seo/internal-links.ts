import { db } from "@/lib/db";
import type { BlogKind } from "@/generated/prisma/client";
import type { AppLocale } from "@/modules/i18n/routing";

function pickTr<T extends { locale: string }>(
  items: T[],
  locale: AppLocale
): T | undefined {
  return (
    items.find((i) => i.locale === locale) ??
    items.find((i) => i.locale === "en") ??
    items[0]
  );
}

export async function getRelatedServices(options: {
  categorySlug: string;
  excludeSlug: string;
  locale: AppLocale;
  limit?: number;
}) {
  const services = await db.service.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      slug: { not: options.excludeSlug },
      category: { slug: options.categorySlug, deletedAt: null },
    },
    orderBy: { order: "asc" },
    take: options.limit ?? 3,
    include: {
      translations: true,
      category: true,
    },
  });

  return services.map((s) => {
    const tr = pickTr(s.translations, options.locale);
    return {
      slug: s.slug,
      categorySlug: s.category.slug,
      title: tr?.title ?? s.slug,
      summary: tr?.summary ?? "",
    };
  });
}

export async function getRelatedResources(options: {
  kind?: BlogKind;
  excludeSlug: string;
  locale: AppLocale;
  limit?: number;
}) {
  const posts = await db.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      slug: { not: options.excludeSlug },
      ...(options.kind ? { kind: options.kind } : {}),
    },
    orderBy: { publishedAt: "desc" },
    take: options.limit ?? 3,
    include: { translations: true },
  });

  return posts.map((p) => {
    const tr = pickTr(p.translations, options.locale);
    return {
      slug: p.slug,
      kind: p.kind,
      title: tr?.title ?? p.slug,
      excerpt: tr?.excerpt ?? "",
    };
  });
}

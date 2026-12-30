import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import type { PortfolioCategory } from "@/generated/prisma/client";
import { getLocalized } from "@/modules/i18n/localized";
import type { AppLocale } from "@/modules/i18n/routing";
import {
  PUBLIC_COVER_MEDIA,
  canExposePortfolioMedia,
} from "@/modules/media/usage";

function toLocaleMap<T extends { locale: AppLocale }>(
  translations: T[]
): Partial<Record<AppLocale, T>> {
  const map: Partial<Record<AppLocale, T>> = {};
  for (const t of translations) {
    map[t.locale] = t;
  }
  return map;
}

const VALID_CATEGORIES = new Set<PortfolioCategory>([
  "ORTHODOX_WEDDING",
  "BAPTISM_CHRISTENING",
  "RELIGIOUS_CELEBRATION",
  "FAMILY_EVENT",
  "CHURCH_EVENT",
  "CORPORATE_INSTITUTIONAL",
]);

export function parsePortfolioCategory(
  raw?: string | null
): PortfolioCategory | null {
  if (!raw) return null;
  const upper = raw.toUpperCase() as PortfolioCategory;
  return VALID_CATEGORIES.has(upper) ? upper : null;
}

async function computePublicPortfolioList(input: {
  locale: AppLocale;
  category?: PortfolioCategory | null;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, input.page ?? 1);
  const pageSize = input.pageSize ?? 9;

  // Enforce PUBLISHED + clientPermissionGranted = true in the data layer
  const where = {
    deletedAt: null,
    status: "PUBLISHED" as const,
    clientPermissionGranted: true as const,
    ...(input.category ? { category: input.category } : {}),
  };

  const [total, rows] = await Promise.all([
    db.portfolioProject.count({ where }),
    db.portfolioProject.findMany({
      where,
      orderBy: [
        { isFeatured: "desc" },
        { eventDate: "desc" },
        { updatedAt: "desc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        translations: true,
        media: {
          where: { media: PUBLIC_COVER_MEDIA },
          orderBy: { order: "asc" },
          take: 1,
          include: { media: true },
        },
      },
    }),
  ]);

  const items = rows
    .filter((p) => canExposePortfolioMedia(p))
    .map((p) => {
      const tr = getLocalized(toLocaleMap(p.translations), input.locale).value;
      const firstMedia =
        p.media[0]?.media && p.media[0].media.clientApproved === true
          ? p.media[0].media
          : undefined;
      const altMap =
        (firstMedia?.altText as { en?: string; am?: string; om?: string }) ??
        {};
      return {
        id: p.id,
        slug: p.slug,
        category: p.category,
        location: p.location,
        eventDate: p.eventDate ? p.eventDate.toISOString().slice(0, 10) : null,
        title: tr?.title ?? p.slug,
        concept: tr?.concept ?? "",
        imageUrl: firstMedia?.url ?? null,
        imageAlt: altMap[input.locale] || altMap.en || tr?.title || p.slug,
      };
    });

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

const getCachedPublicPortfolioList = unstable_cache(
  (
    locale: AppLocale,
    category: PortfolioCategory | null,
    page: number,
    pageSize: number
  ) => computePublicPortfolioList({ locale, category, page, pageSize }),
  ["public-portfolio-list"],
  { revalidate: 120, tags: [CACHE_TAGS.portfolio] }
);

export async function getPublicPortfolioList(input: {
  locale: AppLocale;
  category?: PortfolioCategory | null;
  page?: number;
  pageSize?: number;
}) {
  const category = input.category ?? null;
  const page = Math.max(1, input.page ?? 1);
  const pageSize = input.pageSize ?? 9;
  try {
    return await getCachedPublicPortfolioList(
      input.locale,
      category,
      page,
      pageSize
    );
  } catch {
    return computePublicPortfolioList({
      locale: input.locale,
      category,
      page,
      pageSize,
    });
  }
}

export async function getPublicPortfolioBySlug(
  slug: string,
  locale: AppLocale
) {
  const project = await db.portfolioProject.findFirst({
    where: {
      slug,
      deletedAt: null,
      status: "PUBLISHED",
      clientPermissionGranted: true,
    },
    include: {
      translations: true,
      media: {
        where: { media: { deletedAt: null, clientApproved: true } },
        orderBy: { order: "asc" },
        include: { media: true },
      },
    },
  });

  if (!project || !canExposePortfolioMedia(project)) {
    return null;
  }

  const tr = getLocalized(toLocaleMap(project.translations), locale).value;

  const [adjacentRows, relatedRows] = await Promise.all([
    db.portfolioProject.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        clientPermissionGranted: true,
      },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        translations: true,
      },
    }),
    db.portfolioProject.findMany({
      where: {
        id: { not: project.id },
        category: project.category,
        deletedAt: null,
        status: "PUBLISHED",
        clientPermissionGranted: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 3,
      include: {
        translations: true,
        media: {
          where: { media: PUBLIC_COVER_MEDIA },
          orderBy: { order: "asc" },
          take: 1,
          include: { media: true },
        },
      },
    }),
  ]);

  const currentIdx = adjacentRows.findIndex((r) => r.id === project.id);
  const prevRow = currentIdx > 0 ? adjacentRows[currentIdx - 1] : null;
  const nextRow =
    currentIdx >= 0 && currentIdx < adjacentRows.length - 1
      ? adjacentRows[currentIdx + 1]
      : null;

  const mapTitle = (row: (typeof adjacentRows)[number] | null | undefined) => {
    if (!row) return null;
    const t = getLocalized(toLocaleMap(row.translations), locale).value;
    return { slug: row.slug, title: t?.title ?? row.slug };
  };

  return {
    id: project.id,
    slug: project.slug,
    category: project.category,
    location: project.location,
    eventDate: project.eventDate
      ? project.eventDate.toISOString().slice(0, 10)
      : null,
    title: tr?.title ?? project.slug,
    descriptionHtml: tr?.description ?? "",
    concept: tr?.concept ?? "",
    coverUrl:
      project.media.find(({ media }) => media.type === "IMAGE")?.media.url ??
      null,
    servicesProvided: tr?.servicesProvided ?? [],
    gallery: project.media
      .filter(
        (pm) =>
          pm.media &&
          pm.media.deletedAt == null &&
          pm.media.clientApproved === true
      )
      .map((pm) => {
        const altMap =
          (pm.media.altText as { en?: string; am?: string; om?: string }) ?? {};
        return {
          id: pm.media.id,
          type: pm.media.type,
          src: pm.media.url,
          alt: altMap[locale] || altMap.en || tr?.title || project.slug,
          caption: pm.caption || pm.media.caption || undefined,
        };
      }),
    previous: mapTitle(prevRow),
    next: mapTitle(nextRow),
    related: relatedRows
      .filter((r) => canExposePortfolioMedia(r))
      .map((r) => {
        const rt = getLocalized(toLocaleMap(r.translations), locale).value;
        const firstMedia = r.media[0]?.media;
        const altMap =
          (firstMedia?.altText as { en?: string; am?: string; om?: string }) ??
          {};
        return {
          id: r.id,
          slug: r.slug,
          title: rt?.title ?? r.slug,
          imageUrl: firstMedia?.url ?? null,
          imageAlt: altMap[locale] || altMap.en || rt?.title || r.slug,
        };
      }),
  };
}

export async function getPublicPortfolioSlugs(): Promise<string[]> {
  const rows = await db.portfolioProject.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      clientPermissionGranted: true,
    },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

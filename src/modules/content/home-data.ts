import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { getLocalized } from "@/modules/i18n/localized";
import type { AppLocale } from "@/modules/i18n/routing";
import {
  PUBLIC_COVER_MEDIA,
  canExposePortfolioMedia,
} from "@/modules/media/usage";
import { mergeSiteImages } from "@/modules/content/site-images";

function toLocaleMap<T extends { locale: AppLocale }>(
  translations: T[]
): Partial<Record<AppLocale, T>> {
  const map: Partial<Record<AppLocale, T>> = {};
  for (const t of translations) {
    map[t.locale] = t;
  }
  return map;
}

async function computeHomepageData(locale: AppLocale) {
  const [
    homePage,
    serviceCategories,
    featuredWeddingsRaw,
    selectedProjectsRaw,
    templatesRaw,
    testimonialsRaw,
    settingsRaw,
  ] = await Promise.all([
    db.page.findFirst({
      where: { key: "home", status: "PUBLISHED", deletedAt: null },
      include: { translations: true },
    }),
    db.serviceCategory.findMany({
      where: {
        deletedAt: null,
        services: { some: { deletedAt: null, status: "PUBLISHED" } },
      },
      orderBy: { order: "asc" },
      take: 5,
      include: { translations: true },
    }),
    db.portfolioProject.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        clientPermissionGranted: true,
        category: "ORTHODOX_WEDDING",
        isFeatured: true,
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
    db.portfolioProject.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        clientPermissionGranted: true,
      },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      take: 4,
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
    db.invitationTemplate.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { order: "asc" },
      take: 3,
      include: { translations: true },
    }),
    db.testimonial.findMany({
      where: { deletedAt: null, approved: true, consentGiven: true },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
    db.siteSetting.findMany({
      where: { key: { in: ["contact", "social", "seo", "site_images"] } },
    }),
  ]);

  const homeTranslation = homePage
    ? getLocalized(toLocaleMap(homePage.translations), locale).value
    : undefined;

  const categories = serviceCategories.map((cat) => {
    const tr = getLocalized(toLocaleMap(cat.translations), locale).value;
    return {
      id: cat.id,
      slug: cat.slug,
      image: cat.image,
      title: tr?.title ?? cat.slug,
      description: tr?.description ?? "",
    };
  });

  const mapProject = (p: (typeof featuredWeddingsRaw)[number]) => {
    if (!canExposePortfolioMedia(p)) return null;
    const tr = getLocalized(toLocaleMap(p.translations), locale).value;
    const firstMedia = p.media[0]?.media;
    const altMap =
      (firstMedia?.altText as { en?: string; am?: string; om?: string }) ?? {};
    return {
      id: p.id,
      slug: p.slug,
      category: p.category,
      location: p.location,
      eventDate: p.eventDate ? p.eventDate.toISOString().slice(0, 10) : null,
      title: tr?.title ?? p.slug,
      concept: tr?.concept ?? "",
      imageUrl: firstMedia?.url ?? null,
      imageAlt: altMap[locale] || altMap.en || tr?.title || p.slug,
    };
  };

  const featuredWeddings = featuredWeddingsRaw
    .map(mapProject)
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const selectedProjects = selectedProjectsRaw
    .map(mapProject)
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const templates = templatesRaw.map((tpl) => {
    const tr = getLocalized(toLocaleMap(tpl.translations), locale).value;
    return {
      id: tpl.id,
      slug: tpl.slug,
      previewImage: tpl.previewImage,
      title: tr?.title ?? tpl.slug,
      description: tr?.description ?? "",
    };
  });

  const testimonials = testimonialsRaw.map((tm) => {
    const tr = getLocalized(toLocaleMap(tm.translations), locale).value;
    return {
      id: tm.id,
      authorName: tm.authorName,
      eventType: tm.eventType,
      quote: tr?.quote ?? "",
      location: tr?.location ?? "",
    };
  });

  const settingsMap = new Map(
    settingsRaw.map((s) => [s.key, (s.value as Record<string, string>) ?? {}])
  );

  const homeSections =
    (homePage?.sections as { heroImage?: string } | null) ?? {};

  return {
    homeTranslation,
    homeHeroImage: homeSections.heroImage || null,
    categories,
    featuredWeddings,
    selectedProjects,
    templates,
    testimonials,
    contact: settingsMap.get("contact") ?? {},
    social: settingsMap.get("social") ?? {},
    seo: settingsMap.get("seo") ?? {},
    siteImages: mergeSiteImages(
      settingsMap.get("site_images") as Record<string, unknown> | undefined
    ),
  };
}

const getCachedHomepageData = unstable_cache(
  computeHomepageData,
  ["public-homepage-data"],
  {
    revalidate: 120,
    tags: [
      CACHE_TAGS.pages,
      CACHE_TAGS.services,
      CACHE_TAGS.portfolio,
      CACHE_TAGS.invitations,
      CACHE_TAGS.testimonials,
      CACHE_TAGS.settings,
    ],
  }
);

export async function getHomepageData(locale: AppLocale) {
  try {
    return await getCachedHomepageData(locale);
  } catch {
    return computeHomepageData(locale);
  }
}

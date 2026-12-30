import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { getLocalized } from "@/modules/i18n/localized";
import type { AppLocale } from "@/modules/i18n/routing";

function toLocaleMap<T extends { locale: AppLocale }>(
  translations: T[]
): Partial<Record<AppLocale, T>> {
  const map: Partial<Record<AppLocale, T>> = {};
  for (const t of translations) {
    map[t.locale] = t;
  }
  return map;
}

/** Category addresses used before the services were grouped as in the brief. */
export const LEGACY_CATEGORY_SLUGS: Record<string, string> = {
  "baptism-christening": "religious-celebrations",
  "religious-family-celebrations": "religious-celebrations",
  "church-community-events": "orthodox-institutional-events",
  "diaspora-destination-coordination": "family-private-events",
};

/** Current category of a published service, whatever address was requested. */
export async function getServiceCategorySlug(
  serviceSlug: string
): Promise<string | null> {
  const service = await db.service.findFirst({
    where: {
      slug: serviceSlug,
      status: "PUBLISHED",
      deletedAt: null,
      category: { deletedAt: null },
    },
    select: { category: { select: { slug: true } } },
  });
  return service?.category.slug ?? null;
}

const fetchCachedServiceCategories = unstable_cache(
  async () =>
    db.serviceCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: {
        translations: true,
        services: {
          where: { deletedAt: null, status: "PUBLISHED" },
          orderBy: { order: "asc" },
          include: { translations: true },
        },
      },
    }),
  ["public-services-overview"],
  { revalidate: 300, tags: [CACHE_TAGS.services] }
);

export async function getServicesOverview(locale: AppLocale) {
  let categories;
  try {
    categories = await fetchCachedServiceCategories();
  } catch {
    categories = await db.serviceCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: {
        translations: true,
        services: {
          where: { deletedAt: null, status: "PUBLISHED" },
          orderBy: { order: "asc" },
          include: { translations: true },
        },
      },
    });
  }

  return categories.map((cat) => {
    const catTr = getLocalized(toLocaleMap(cat.translations), locale).value;
    return {
      id: cat.id,
      slug: cat.slug,
      order: cat.order,
      image: cat.image,
      title: catTr?.title ?? cat.slug,
      description: catTr?.description ?? "",
      services: cat.services.map((svc) => {
        const svcTr = getLocalized(toLocaleMap(svc.translations), locale).value;
        return {
          id: svc.id,
          slug: svc.slug,
          title: svcTr?.title ?? svc.slug,
          summary: svcTr?.summary ?? "",
          inclusions: svcTr?.inclusions ?? [],
        };
      }),
    };
  });
}

export async function getServiceBySlug(
  categorySlug: string,
  serviceSlug: string,
  locale: AppLocale
) {
  const service = await db.service.findFirst({
    where: {
      slug: serviceSlug,
      status: "PUBLISHED",
      deletedAt: null,
      category: {
        slug: categorySlug,
        deletedAt: null,
      },
    },
    include: {
      translations: true,
      category: {
        include: { translations: true },
      },
    },
  });

  if (!service) return null;

  const svcTr = getLocalized(toLocaleMap(service.translations), locale).value;
  const catTr = getLocalized(
    toLocaleMap(service.category.translations),
    locale
  ).value;

  const processSteps =
    (svcTr?.processSteps as Array<{ title: string; description: string }>) ??
    [];
  const faqs =
    (svcTr?.faqs as Array<{ question: string; answer: string }>) ?? [];

  return {
    id: service.id,
    slug: service.slug,
    categorySlug: service.category.slug,
    categoryTitle: catTr?.title ?? service.category.slug,
    categoryImage: service.category.image,
    heroImage: service.heroImage,
    photos: service.photos,
    title: svcTr?.title ?? service.slug,
    summary: svcTr?.summary ?? "",
    descriptionHtml: svcTr?.description ?? "",
    inclusions: svcTr?.inclusions ?? [],
    processSteps,
    faqs,
    inquiryLabel: svcTr?.inquiryLabel || null,
  };
}

export async function getPublishedServiceParams() {
  const services = await db.service.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      category: { deletedAt: null },
    },
    select: {
      slug: true,
      category: { select: { slug: true } },
    },
  });

  return services.map((s) => ({
    category: s.category.slug,
    slug: s.slug,
  }));
}

const fetchCachedCelebrationCategories = unstable_cache(
  async () =>
    db.serviceCategory.findMany({
      where: {
        deletedAt: null,
        slug: {
          in: [
            "religious-celebrations",
            "family-private-events",
            "orthodox-institutional-events",
          ],
        },
      },
      orderBy: { order: "asc" },
      include: {
        translations: true,
        services: {
          where: { deletedAt: null, status: "PUBLISHED" },
          orderBy: { order: "asc" },
          include: { translations: true },
        },
      },
    }),
  ["public-celebrations-services"],
  { revalidate: 300, tags: [CACHE_TAGS.services] }
);

export async function getOrthodoxCelebrationsServices(locale: AppLocale) {
  let categories;
  try {
    categories = await fetchCachedCelebrationCategories();
  } catch {
    categories = await db.serviceCategory.findMany({
      where: {
        deletedAt: null,
        slug: {
          in: [
            "religious-celebrations",
            "family-private-events",
            "orthodox-institutional-events",
          ],
        },
      },
      orderBy: { order: "asc" },
      include: {
        translations: true,
        services: {
          where: { deletedAt: null, status: "PUBLISHED" },
          orderBy: { order: "asc" },
          include: { translations: true },
        },
      },
    });
  }

  return categories.map((cat) => {
    const catTr = getLocalized(toLocaleMap(cat.translations), locale).value;
    return {
      id: cat.id,
      slug: cat.slug,
      image: cat.image,
      title: catTr?.title ?? cat.slug,
      description: catTr?.description ?? "",
      services: cat.services.map((svc) => {
        const svcTr = getLocalized(toLocaleMap(svc.translations), locale).value;
        return {
          id: svc.id,
          slug: svc.slug,
          categorySlug: cat.slug,
          title: svcTr?.title ?? svc.slug,
          summary: svcTr?.summary ?? "",
          inclusions: svcTr?.inclusions ?? [],
        };
      }),
    };
  });
}

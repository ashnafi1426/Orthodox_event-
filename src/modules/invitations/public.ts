import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import type { AppLocale } from "@/modules/i18n/routing";

function pickTranslation<T extends { locale: string }>(
  translations: T[],
  locale: AppLocale
): T | undefined {
  return (
    translations.find((t) => t.locale === locale) ??
    translations.find((t) => t.locale === "en") ??
    translations[0]
  );
}
import {
  parseLayoutConfig,
  type InvitationLayoutConfig,
} from "@/modules/invitations/layout";

export interface PublicInvitationCategory {
  id: string;
  slug: string;
  order: number;
  title: string;
  description: string | null;
}

export interface PublicInvitationTemplate {
  id: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  categoryTitle: string;
  previewImage: string | null;
  supportedLocales: AppLocale[];
  styleTags: string[];
  layoutConfig: InvitationLayoutConfig;
  order: number;
  title: string;
  description: string | null;
}

const fetchCachedInvitationCategories = unstable_cache(
  async () =>
    db.invitationCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
  ["public-invitation-categories"],
  { revalidate: 120, tags: [CACHE_TAGS.invitations] }
);

export async function getPublicInvitationCategories(
  locale: AppLocale
): Promise<PublicInvitationCategory[]> {
  let categories;
  try {
    categories = await fetchCachedInvitationCategories();
  } catch {
    categories = await db.invitationCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    });
  }

  return categories.map((cat) => {
    const tr = pickTranslation(cat.translations, locale);
    return {
      id: cat.id,
      slug: cat.slug,
      order: cat.order,
      title: tr?.title ?? cat.slug,
      description: tr?.description ?? null,
    };
  });
}

const fetchCachedInvitationTemplates = unstable_cache(
  async (
    categorySlug: string | null,
    lang: AppLocale | "all" | null,
    style: string | null
  ) =>
    db.invitationTemplate.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        ...(lang && lang !== "all" ? { supportedLocales: { has: lang } } : {}),
        ...(style && style !== "all" ? { styleTags: { has: style } } : {}),
        category: {
          deletedAt: null,
          ...(categorySlug && categorySlug !== "all"
            ? { slug: categorySlug }
            : {}),
        },
      },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: {
        translations: true,
        category: {
          include: { translations: true },
        },
      },
    }),
  ["public-invitation-templates"],
  { revalidate: 120, tags: [CACHE_TAGS.invitations] }
);

export async function getPublicInvitationTemplates(options: {
  locale: AppLocale;
  categorySlug?: string;
  lang?: AppLocale | "all";
  style?: string;
}): Promise<PublicInvitationTemplate[]> {
  const { locale, categorySlug, lang, style } = options;

  let templates;
  try {
    templates = await fetchCachedInvitationTemplates(
      categorySlug ?? null,
      lang ?? null,
      style ?? null
    );
  } catch {
    templates = await db.invitationTemplate.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        ...(lang && lang !== "all" ? { supportedLocales: { has: lang } } : {}),
        ...(style && style !== "all" ? { styleTags: { has: style } } : {}),
        category: {
          deletedAt: null,
          ...(categorySlug && categorySlug !== "all"
            ? { slug: categorySlug }
            : {}),
        },
      },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: {
        translations: true,
        category: {
          include: { translations: true },
        },
      },
    });
  }

  return templates.map((tpl) => {
    const tr = pickTranslation(tpl.translations, locale);
    const catTr = pickTranslation(tpl.category.translations, locale);
    return {
      id: tpl.id,
      slug: tpl.slug,
      categoryId: tpl.categoryId,
      categorySlug: tpl.category.slug,
      categoryTitle: catTr?.title ?? tpl.category.slug,
      previewImage: tpl.previewImage,
      supportedLocales: tpl.supportedLocales as AppLocale[],
      styleTags: tpl.styleTags,
      layoutConfig: parseLayoutConfig(tpl.layoutConfig),
      order: tpl.order,
      title: tr?.title ?? tpl.slug,
      description: tr?.description ?? null,
    };
  });
}

export async function getPublicInvitationTemplateBySlug(
  slug: string,
  locale: AppLocale
): Promise<PublicInvitationTemplate | null> {
  const tpl = await db.invitationTemplate.findFirst({
    where: {
      slug,
      isActive: true,
      deletedAt: null,
      category: { deletedAt: null },
    },
    include: {
      translations: true,
      category: {
        include: { translations: true },
      },
    },
  });

  if (!tpl) return null;

  const tr = pickTranslation(tpl.translations, locale);
  const catTr = pickTranslation(tpl.category.translations, locale);

  return {
    id: tpl.id,
    slug: tpl.slug,
    categoryId: tpl.categoryId,
    categorySlug: tpl.category.slug,
    categoryTitle: catTr?.title ?? tpl.category.slug,
    previewImage: tpl.previewImage,
    supportedLocales: tpl.supportedLocales as AppLocale[],
    styleTags: tpl.styleTags,
    layoutConfig: parseLayoutConfig(tpl.layoutConfig),
    order: tpl.order,
    title: tr?.title ?? tpl.slug,
    description: tr?.description ?? null,
  };
}

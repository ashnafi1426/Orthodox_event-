import { cache } from "react";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import type { AppLocale } from "@/modules/i18n/routing";
import { realTextOrEmpty, toExternalUrl } from "./placeholder";

export const GA4_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;

export interface PublicSiteSettings {
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  footerDescription: string;
  ga4Id: string;
  seoTitle: string;
  seoDescription: string;
  googleSiteVerification: string;
  budgetRanges: string[];
}

type SettingRow = { key: string; value: unknown };

/** One text for all languages (string) or one per language ({ en, am, om }). */
function pickLocalized(value: unknown, locale: AppLocale): string {
  if (typeof value === "string") {
    return locale === "en" ? realTextOrEmpty(value) : "";
  }
  return realTextOrEmpty((value as Record<string, unknown> | null)?.[locale]);
}

export function parseBudgetRanges(value: unknown): string[] {
  const items = (value as { items?: unknown } | null)?.items;
  if (!Array.isArray(items)) return [];
  const clean = items.map(realTextOrEmpty).filter((v) => v.length <= 80);
  return [...new Set(clean.filter(Boolean))].slice(0, 12);
}

export function toPublicSiteSettings(
  rows: SettingRow[],
  locale: AppLocale
): PublicSiteSettings {
  const byKey = new Map(
    rows.map((r) => [r.key, (r.value as Record<string, unknown>) ?? {}])
  );
  const contact = byKey.get("contact") ?? {};
  const social = byKey.get("social") ?? {};
  const seo = byKey.get("seo") ?? {};
  const dbGa4 = realTextOrEmpty(byKey.get("analytics")?.ga4Id).toUpperCase();
  const envGa4 = (process.env.NEXT_PUBLIC_GA4_ID ?? "").trim().toUpperCase();
  const ga4Id = dbGa4 || envGa4;

  return {
    address: realTextOrEmpty(contact.address),
    phone: realTextOrEmpty(contact.phone),
    email: realTextOrEmpty(contact.email),
    whatsapp:
      realTextOrEmpty(contact.whatsapp) ||
      realTextOrEmpty(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
    instagram: toExternalUrl(social.instagram),
    facebook: toExternalUrl(social.facebook),
    tiktok: toExternalUrl(social.tiktok),
    footerDescription: pickLocalized(byKey.get("footer")?.description, locale),
    ga4Id: GA4_ID_PATTERN.test(ga4Id) ? ga4Id : "",
    seoTitle: pickLocalized(seo.defaultTitle, locale),
    seoDescription: pickLocalized(seo.defaultDescription, locale),
    googleSiteVerification: realTextOrEmpty(seo.googleSiteVerification),
    budgetRanges: parseBudgetRanges(byKey.get("budget_ranges")),
  };
}

const fetchCachedSiteSettingsRows = unstable_cache(
  async () =>
    db.siteSetting
      .findMany({
        where: {
          key: {
            in: [
              "contact",
              "social",
              "footer",
              "analytics",
              "seo",
              "budget_ranges",
            ],
          },
        },
      })
      .catch(() => []),
  ["public-site-settings"],
  { revalidate: 300, tags: [CACHE_TAGS.settings] }
);

export const getPublicSiteSettings = cache(
  async (locale: AppLocale): Promise<PublicSiteSettings> => {
    let rows: SettingRow[] = [];
    try {
      rows = await fetchCachedSiteSettingsRows();
    } catch {
      rows = await db.siteSetting
        .findMany({
          where: {
            key: {
              in: [
                "contact",
                "social",
                "footer",
                "analytics",
                "seo",
                "budget_ranges",
              ],
            },
          },
        })
        .catch(() => []);
    }
    return toPublicSiteSettings(rows, locale);
  }
);

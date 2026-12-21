import type { Metadata } from "next";
import { locales, type AppLocale } from "@/modules/i18n/routing";

export interface BuildLocalizedMetadataInput {
  locale: AppLocale;
  pathname?: string;
  title?: string;
  description?: string;
  ogImage?: string;
  noIndex?: boolean;
}

/**
 * Builds Next.js Metadata with canonical URL, hreflang alternates (`en`, `am`, `om`, `x-default`),
 * Open Graph, and Twitter cards.
 */
export function buildLocalizedMetadata({
  locale,
  pathname = "",
  title,
  description,
  ogImage,
  noIndex = false,
}: BuildLocalizedMetadataInput): Metadata {
  const normalizedPath =
    pathname && pathname !== "/"
      ? pathname.startsWith("/")
        ? pathname
        : `/${pathname}`
      : "";

  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = `/${loc}${normalizedPath}`;
  }
  languages["x-default"] = `/en${normalizedPath}`;

  const canonical = `/${locale}${normalizedPath}`;
  const resolvedOgImage = ogImage || `/${locale}/opengraph-image`;

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      url: canonical,
      siteName: "SEPHÉLIA Orthodox Events",
      locale,
      type: "website",
      images: [{ url: resolvedOgImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      images: [resolvedOgImage],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

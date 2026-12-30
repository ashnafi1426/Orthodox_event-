import type { Metadata } from "next";
import type * as React from "react";
import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_Ethiopic,
  Noto_Serif_Ethiopic,
} from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { CookieConsentAndAnalytics } from "@/components/layout/CookieConsentAndAnalytics";
import { getPublicSiteSettings } from "@/modules/content/site-settings";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import {
  getLocaleDirection,
  routing,
  type AppLocale,
} from "@/modules/i18n/routing";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSerifEthiopic = Noto_Serif_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-serif-ethiopic",
  display: "swap",
});

const notoSansEthiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-ethiopic",
  display: "swap",
});

/**
 * Every page must be rendered per request: the Content-Security-Policy carries a
 * fresh nonce each time, and prerendered HTML cannot contain it. A static page
 * would therefore have all of its scripts blocked in production.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const tSeo = await getTranslations({
    locale: resolvedLocale,
    namespace: "seo",
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const settings = await getPublicSiteSettings(resolvedLocale);
  const gscToken = settings.googleSiteVerification;

  return {
    metadataBase: new URL(siteUrl),
    ...buildLocalizedMetadata({
      locale: resolvedLocale,
      pathname: "",
      title: settings.seoTitle || tSeo("defaultTitle"),
      description: settings.seoDescription || tSeo("defaultDescription"),
    }),
    ...(gscToken ? { verification: { google: gscToken } } : {}),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const [messages, settings] = await Promise.all([
    getMessages(),
    getPublicSiteSettings(locale),
  ]);
  const dir = getLocaleDirection(locale);

  const fontVars =
    locale === "am"
      ? `${cormorantGaramond.variable} ${inter.variable} ${notoSerifEthiopic.variable} ${notoSansEthiopic.variable}`
      : `${cormorantGaramond.variable} ${inter.variable}`;

  return (
    <html lang={locale} dir={dir} className={`${fontVars} h-full antialiased`}>
      <body className="bg-warm-ivory text-dark-espresso flex min-h-full flex-col">
        <NextIntlClientProvider messages={messages}>
          {children}
          <CookieConsentAndAnalytics ga4Id={settings.ga4Id} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

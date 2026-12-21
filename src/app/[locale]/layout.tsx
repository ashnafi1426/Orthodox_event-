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
import { db } from "@/lib/db";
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
  const seoSetting = await db.siteSetting
    .findUnique({ where: { key: "seo" } })
    .catch(() => null);
  const gscToken = (
    seoSetting?.value as { googleSiteVerification?: string } | null
  )?.googleSiteVerification;

  return {
    metadataBase: new URL(siteUrl),
    ...buildLocalizedMetadata({
      locale: resolvedLocale,
      pathname: "",
      title: tSeo("defaultTitle"),
      description: tSeo("defaultDescription"),
    }),
    ...(gscToken ? { verification: { google: gscToken } } : {}),
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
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
  const messages = await getMessages();
  const dir = getLocaleDirection(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${cormorantGaramond.variable} ${inter.variable} ${notoSerifEthiopic.variable} ${notoSansEthiopic.variable} h-full antialiased`}
    >
      <body className="bg-warm-ivory text-dark-espresso flex min-h-full flex-col">
        <NextIntlClientProvider messages={messages}>
          {children}
          <CookieConsentAndAnalytics
            ga4Id={process.env.NEXT_PUBLIC_GA4_ID}
            locale={locale}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

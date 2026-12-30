import type * as React from "react";
import { hasLocale } from "next-intl";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { NavigationProgressBar } from "@/components/layout/NavigationProgressBar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { getPublicSiteSettings } from "@/modules/content/site-settings";
import { routing } from "@/modules/i18n/routing";

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const settings = await getPublicSiteSettings(
    hasLocale(routing.locales, locale) ? locale : routing.defaultLocale
  );

  return (
    <>
      <NavigationProgressBar />
      <Header />
      <main id="main-content" data-site-main="true" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings.whatsapp} />
    </>
  );
}

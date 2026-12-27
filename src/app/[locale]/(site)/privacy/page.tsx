import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/ui/Section";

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
  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "footer",
  });

  return buildCmsPageMetadata({
    key: "privacy",
    locale: resolvedLocale,
    pathname: "/privacy",
    title: `${t("privacy")} | SEPHÉLIA Orthodox Events`,
    description: t("privacy"),
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [tFooter, page] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "footer" }),
    getCmsPage("privacy", resolvedLocale),
  ]);

  // Not published yet (or taken offline by staff): do not show an empty page.
  if (!page?.html) notFound();

  return (
    <>
      <PageHero
        compact
        eyebrow="SEPHÉLIA"
        title={page.title || tFooter("privacy")}
        imageSrc={page.heroImage}
      />

      <Section tone="soft" containerSize="narrow">
        <div
          className="prose prose-base text-dark-espresso-muted max-w-none"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      </Section>
    </>
  );
}

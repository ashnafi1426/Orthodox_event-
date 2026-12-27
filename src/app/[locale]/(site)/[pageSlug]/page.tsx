import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getCustomPageBySlug } from "@/modules/content/public-pages";
import { routing } from "@/modules/i18n/routing";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/ui/Section";

interface CustomPageProps {
  params: Promise<{ locale: string; pageSlug: string }>;
}

async function loadPage({ params }: CustomPageProps) {
  const { locale, pageSlug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const page = await getCustomPageBySlug(pageSlug, locale);
  if (!page) notFound();
  return { locale, page };
}

export async function generateMetadata(
  props: CustomPageProps
): Promise<Metadata> {
  const { locale, page } = await loadPage(props);
  return buildLocalizedMetadata({
    locale,
    pathname: `/${page.slug}`,
    title: page.seoTitle || `${page.title} | SEPHÉLIA Orthodox Events`,
    description: page.seoDescription || undefined,
    ogImage: page.ogImage || undefined,
  });
}

/** A page created by staff in Admin → Pages. */
export default async function CustomPage(props: CustomPageProps) {
  const { locale, page } = await loadPage(props);
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${locale}` },
    { name: page.title, url: `${siteUrl}/${locale}/${page.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <PageHero
        compact
        eyebrow="SEPHÉLIA"
        title={page.title}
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

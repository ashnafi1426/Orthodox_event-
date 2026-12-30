import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { getLocalized } from "@/modules/i18n/localized";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getPublicSiteSettings } from "@/modules/content/site-settings";
import { getSiteImages } from "@/modules/content/site-images";
import {
  PUBLIC_COVER_MEDIA,
  canExposePortfolioMedia,
} from "@/modules/media/usage";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { StepGrid } from "@/components/ui/StepGrid";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PhotoFallback } from "@/components/ui/PhotoFallback";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";
import { WeddingInquiryForm } from "@/components/forms/WeddingInquiryForm";

const getCachedWeddingProjects = unstable_cache(
  async () =>
    db.portfolioProject.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        clientPermissionGranted: true,
        category: "ORTHODOX_WEDDING",
      },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      take: 6,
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
  ["public-weddings-projects"],
  { revalidate: 120, tags: [CACHE_TAGS.portfolio] }
);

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
    namespace: "weddings",
  });

  return buildCmsPageMetadata({
    key: "weddings",
    locale: resolvedLocale,
    pathname: "/weddings",
    title: `${t("title")} | SEPHÉLIA Orthodox Events`,
    description: t("intro"),
  });
}

export default async function WeddingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [
    tCommon,
    tNav,
    tWeddings,
    weddingsPage,
    settings,
    projectsRaw,
    siteImages,
  ] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "common" }),
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "weddings" }),
    getCmsPage("weddings", resolvedLocale),
    getPublicSiteSettings(resolvedLocale),
    getCachedWeddingProjects().catch(() => []),
    getSiteImages(),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("weddings"), url: `${siteUrl}/${resolvedLocale}/weddings` },
  ]);

  const projects = projectsRaw
    .filter((p) => canExposePortfolioMedia(p))
    .map((p) => {
      const trMap: Partial<Record<AppLocale, (typeof p.translations)[number]>> =
        {};
      for (const tr of p.translations) {
        trMap[tr.locale] = tr;
      }
      const tr = getLocalized(trMap, resolvedLocale).value;
      const firstMedia = p.media[0]?.media;
      const altMap =
        (firstMedia?.altText as { en?: string; am?: string; om?: string }) ??
        {};
      return {
        id: p.id,
        slug: p.slug,
        location: p.location,
        title: tr?.title ?? p.slug,
        concept: tr?.concept ?? "",
        descriptionHtml: tr?.description ?? "",
        servicesProvided: tr?.servicesProvided ?? [],
        imageUrl: firstMedia?.url ?? null,
        imageAlt: altMap[resolvedLocale] || altMap.en || tr?.title || p.slug,
      };
    });

  const timelineSteps = [
    tWeddings("step1"),
    tWeddings("step2"),
    tWeddings("step3"),
    tWeddings("step4"),
    tWeddings("step5"),
    tWeddings("step6"),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 1. Photo banner */}
      <PageHero
        eyebrow={tWeddings("eyebrow")}
        title={tWeddings("planningHeading")}
        intro={tWeddings("intro")}
        imageSrc={weddingsPage?.heroImage || siteImages.weddingsHero}
        imageAlt={tWeddings("heroImageAlt")}
      >
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
          <Link
            href="/services#orthodox-weddings"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            {tWeddings("exploreServices")}
          </Link>
          <a
            href="#consultation"
            className="border-warm-ivory/60 text-warm-ivory hover:bg-warm-ivory hover:text-dark-espresso inline-flex min-h-12 items-center justify-center rounded-sm border px-7 py-3.5 text-base font-semibold transition-colors"
          >
            {tCommon("requestConsultation")}
          </a>
        </div>
      </PageHero>

      {/* 2. Wedding Experiences (Teklil, Reception & Melse) */}
      <section className="bg-warm-ivory-soft py-16 md:py-24">
        <Container>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {tWeddings("culturalEyebrow")}
            </p>
            <h2 className="text-dark-espresso mt-3 text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
              {tWeddings("culturalHeading")}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {[
              {
                image: siteImages.weddingsTeklil,
                title: tWeddings("planningChurchTitle"),
                desc: tWeddings("planningChurchDesc"),
                href: "/services#orthodox-weddings",
              },
              {
                image: siteImages.weddingsReception,
                title: tWeddings("planningDayTitle"),
                desc: tWeddings("planningDayDesc"),
                href: "/services#orthodox-weddings",
              },
              {
                image: siteImages.weddingsMelse,
                title: tWeddings("planningReceptionTitle"),
                desc: tWeddings("planningReceptionDesc"),
                href: "/services#orthodox-weddings",
              },
            ].map((card) => (
              <article
                key={card.title}
                className="group lift-card flex flex-col overflow-hidden"
              >
                <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden">
                  <SephImage
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-dark-espresso group-hover:text-royal-wine font-serif text-xl font-medium">
                      {card.title}
                    </h3>
                    <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <div className="mt-5 pt-2">
                    <Link
                      href={card.href}
                      className="text-royal-wine inline-flex min-h-11 items-center gap-1.5 text-sm font-medium hover:underline"
                    >
                      <span>{tWeddings("exploreService")}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-3xl">
            {weddingsPage?.html ? (
              <div
                className="prose prose-base text-dark-espresso-muted max-w-none"
                dangerouslySetInnerHTML={{
                  __html: weddingsPage.html,
                }}
              />
            ) : (
              <p className="text-dark-espresso-muted text-center text-base leading-relaxed">
                {tWeddings("culturalBody")}
              </p>
            )}
          </div>
        </Container>
      </section>

      {/* 3. Wedding Planning Process Timeline */}
      <Section
        eyebrow={tWeddings("processEyebrow")}
        heading={tWeddings("processHeading")}
        tone="ivory"
      >
        <StepGrid
          columns={6}
          items={timelineSteps.map((title) => ({ title }))}
        />
        <div className="mt-10 flex justify-center">
          <a
            href="#consultation"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            {tCommon("requestConsultation")}
          </a>
        </div>
      </Section>

      {/* 4. Wedding Portfolio (couple-approved only) */}
      <Section
        eyebrow={tWeddings("portfolioEyebrow")}
        heading={tWeddings("portfolioHeading")}
        tone="soft"
      >
        {projects.length === 0 ? (
          <div className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted rounded-sm border border-dashed p-8 text-center text-sm">
            {tWeddings("portfolioEmpty")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {projects.map((proj) => (
              <Link
                key={proj.id}
                href={`/portfolio/${proj.slug}`}
                className="group lift-card overflow-hidden"
              >
                <div className="bg-warm-ivory-muted relative aspect-[4/3] w-full">
                  {proj.imageUrl ? (
                    <SephImage
                      src={proj.imageUrl}
                      alt={proj.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <PhotoFallback />
                  )}
                </div>
                <div className="space-y-2 p-5">
                  <h3 className="text-dark-espresso group-hover:text-royal-wine text-xl font-medium">
                    {proj.title}
                  </h3>
                  {proj.location && (
                    <p className="text-dark-espresso-muted text-xs">
                      {proj.location}
                    </p>
                  )}
                  {proj.concept && (
                    <p className="text-dark-espresso-muted text-sm">
                      {proj.concept}
                    </p>
                  )}
                  {proj.servicesProvided.length > 0 && (
                    <p className="text-royal-wine text-xs">
                      {proj.servicesProvided.join(" · ")}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {/* 5. Wedding Consultation Form */}
      <Section
        id="consultation"
        eyebrow={tWeddings("consultEyebrow")}
        heading={tWeddings("consultHeading")}
        intro={tWeddings("consultIntro")}
        tone="ivory"
        containerSize="narrow"
      >
        <WeddingInquiryForm
          turnstileSiteKey={
            process.env.TURNSTILE_SITE_KEY || "1x00000000000000000000AA"
          }
          whatsappNumber={settings.whatsapp}
          budgetRanges={settings.budgetRanges}
        />
      </Section>
    </>
  );
}

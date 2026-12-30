import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getOrthodoxCelebrationsServices } from "@/modules/services/public-services";
import { getSiteImages } from "@/modules/content/site-images";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { PageHero } from "@/components/sections/PageHero";
import { StepGrid } from "@/components/ui/StepGrid";
import { buttonClasses } from "@/components/ui/Button";
import { CmsCopy } from "@/components/ui/CmsCopy";
import { Container } from "@/components/ui/Container";
import { SephImage } from "@/components/ui/SephImage";
import { getServiceCategoryImage } from "@/components/sections/home/ServicesSection";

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
    namespace: "celebrations",
  });

  return buildCmsPageMetadata({
    key: "orthodox-celebrations",
    locale: resolvedLocale,
    pathname: "/orthodox-celebrations",
    title: `${t("title")} | SEPHÉLIA Orthodox Events`,
    description: t("intro"),
  });
}

export default async function OrthodoxCelebrationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [tCommon, tNav, tCeleb, categories, siteImages, cmsPage] =
    await Promise.all([
      getTranslations({ locale: resolvedLocale, namespace: "common" }),
      getTranslations({ locale: resolvedLocale, namespace: "nav" }),
      getTranslations({ locale: resolvedLocale, namespace: "celebrations" }),
      getOrthodoxCelebrationsServices(resolvedLocale),
      getSiteImages(),
      getCmsPage("orthodox-celebrations", resolvedLocale),
    ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    {
      name: tNav("celebrations"),
      url: `${siteUrl}/${resolvedLocale}/orthodox-celebrations`,
    },
  ]);

  const focusAreas = [
    tCeleb("focus1"),
    tCeleb("focus2"),
    tCeleb("focus3"),
    tCeleb("focus4"),
    tCeleb("focus5"),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 1. Photo banner */}
      <PageHero
        eyebrow={tCeleb("eyebrow")}
        title={tCeleb("title")}
        intro={tCeleb("intro")}
        imageSrc={cmsPage?.heroImage || siteImages.celebrationsHero}
        imageAlt={tCeleb("title")}
      >
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
          <a
            href="#celebration-types"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            {tNav("celebrations")}
          </a>
          <Link
            href="/contact#consultation"
            className="border-warm-ivory/60 text-warm-ivory hover:bg-warm-ivory hover:text-dark-espresso inline-flex min-h-12 items-center justify-center rounded-sm border px-7 py-3.5 text-base font-semibold transition-colors"
          >
            {tCommon("requestConsultation")}
          </Link>
        </div>
      </PageHero>

      {/* 2. Celebration Categories (Photo-Backed Cards) */}
      <section
        id="celebration-types"
        className="bg-warm-ivory-soft py-16 md:py-24"
      >
        <Container>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {categories.map((cat, idx) => {
              const imgSrc =
                getServiceCategoryImage(cat.slug, cat.image) ||
                siteImages.celebrationsHero;
              return (
                <article
                  key={cat.id}
                  className="group lift-card flex flex-col overflow-hidden"
                >
                  <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden">
                    <SephImage
                      src={imgSrc}
                      alt={cat.title}
                      fill
                      priority={idx === 0}
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-dark-espresso text-2xl">{cat.title}</h2>
                    {cat.description && (
                      <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                        {cat.description}
                      </p>
                    )}

                    <ul className="border-warm-ivory-border/70 mt-5 flex-1 space-y-1.5 border-t pt-4">
                      {cat.services.map((svc) => (
                        <li key={svc.id}>
                          <Link
                            href={`/services/${svc.categorySlug}/${svc.slug}`}
                            className="group/link text-dark-espresso hover:text-royal-wine inline-flex min-h-11 items-center gap-2 text-sm font-medium"
                          >
                            <span>{svc.title}</span>
                            <ArrowRight
                              aria-hidden="true"
                              className="text-royal-wine h-4 w-4 transition-transform group-hover/link:translate-x-1"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 pt-2">
                      <Link
                        href="/contact#consultation"
                        className="text-royal-wine inline-flex min-h-11 items-center gap-1.5 text-sm font-medium hover:underline"
                      >
                        <span>{tCommon("requestConsultation")}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <CmsCopy html={cmsPage?.html} />

      {/* 3. Sacred Gatherings Focus Areas */}
      <section className="bg-warm-ivory brand-pattern-light py-16 md:py-24">
        <Container>
          <StepGrid
            columns={5}
            titleAs="p"
            items={focusAreas.map((title) => ({ title }))}
          />

          <div className="mt-10 flex justify-center">
            <Link
              href="/contact#consultation"
              className={buttonClasses({ variant: "primary", size: "lg" })}
            >
              {tCommon("requestConsultation")}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}

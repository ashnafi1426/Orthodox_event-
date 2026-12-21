import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getOrthodoxCelebrationsServices } from "@/modules/services/public-services";
import { getSiteImages } from "@/modules/content/site-images";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { buttonClasses } from "@/components/ui/Button";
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

  return buildLocalizedMetadata({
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

  const [tCommon, tNav, tCeleb, categories, siteImages] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "common" }),
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "celebrations" }),
    getOrthodoxCelebrationsServices(resolvedLocale),
    getSiteImages(),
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

      {/* 1. Dark Espresso Two-Column Hero */}
      <section className="bg-dark-espresso text-warm-ivory py-14 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-antique-gold text-xs font-semibold tracking-[0.22em] uppercase">
                {tCeleb("eyebrow")}
              </p>
              <h1 className="text-warm-ivory font-serif text-4xl leading-[1.12] font-medium tracking-tight sm:text-5xl">
                {tCeleb("title")}
              </h1>
              <p className="text-warm-ivory-muted max-w-xl text-base leading-relaxed sm:text-lg">
                {tCeleb("intro")}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#celebration-types"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
                >
                  {tNav("celebrations")}
                </a>
                <Link
                  href="/contact#consultation"
                  className="border-warm-ivory/45 text-warm-ivory hover:bg-warm-ivory/10 inline-flex min-h-11 items-center justify-center rounded-md border px-6 py-3 text-sm font-medium transition-colors"
                >
                  {tCommon("requestConsultation")}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="border-antique-gold/30 bg-dark-espresso-hover overflow-hidden rounded-xl border shadow-lg">
                <SephImage
                  src={siteImages.celebrationsHero}
                  alt={tCeleb("title")}
                  width={1200}
                  height={900}
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="aspect-[4/3] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Celebration Categories (Photo-Backed Cards) */}
      <section id="celebration-types" className="bg-warm-ivory py-16 md:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {categories.map((cat) => {
              const imgSrc =
                getServiceCategoryImage(cat.slug, cat.image) ||
                siteImages.celebrationsHero;
              return (
                <article
                  key={cat.id}
                  className="group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden">
                    <SephImage
                      src={imgSrc}
                      alt={cat.title}
                      fill
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-royal-wine font-serif text-2xl font-medium">
                      {cat.title}
                    </h2>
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

      {/* 3. Sacred Gatherings Focus Areas */}
      <section className="bg-warm-ivory-soft py-16 md:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {focusAreas.map((area, idx) => (
              <div
                key={area}
                className="border-antique-gold/70 space-y-2 border-t pt-4"
              >
                <p className="text-royal-wine font-mono text-xs font-semibold">
                  0{idx + 1}
                </p>
                <p className="text-dark-espresso text-base font-medium">
                  {area}
                </p>
              </div>
            ))}
          </div>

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

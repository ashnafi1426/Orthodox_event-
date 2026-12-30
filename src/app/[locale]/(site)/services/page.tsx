import { getSiteImages } from "@/modules/content/site-images";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getServicesOverview } from "@/modules/services/public-services";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { PageHero } from "@/components/sections/PageHero";
import { CmsCopy } from "@/components/ui/CmsCopy";
import { Container } from "@/components/ui/Container";
import { PhotoFallback } from "@/components/ui/PhotoFallback";
import { SephImage } from "@/components/ui/SephImage";
import { getServiceCategoryImage } from "@/components/sections/home/ServicesSection";
import { CtaBandSection } from "@/components/sections/home/CtaBandSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const tServices = await getTranslations({
    locale: resolvedLocale,
    namespace: "services",
  });

  return buildCmsPageMetadata({
    key: "services",
    locale: resolvedLocale,
    pathname: "/services",
    title: `${tServices("eyebrow")} | SEPHÉLIA Orthodox Events`,
    description: tServices("intro"),
  });
}

export default async function ServicesOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [tNav, tServices, tHome, categories, siteImages, cmsPage] =
    await Promise.all([
      getTranslations({ locale: resolvedLocale, namespace: "nav" }),
      getTranslations({ locale: resolvedLocale, namespace: "services" }),
      getTranslations({ locale: resolvedLocale, namespace: "home" }),
      getServicesOverview(resolvedLocale),
      getSiteImages(),
      getCmsPage("services", resolvedLocale),
    ]);
  const visibleCategories = categories.filter((c) => c.services.length > 0);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("services"), url: `${siteUrl}/${resolvedLocale}/services` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageHero
        compact
        eyebrow={tServices("eyebrow")}
        title={tServices("title")}
        intro={tServices("intro")}
        imageSrc={cmsPage?.heroImage || siteImages.aboutMission}
      />

      <section className="bg-warm-ivory-soft py-14 md:py-20">
        <Container>
          {/* 5 Service Cards: 3 on top + 2 centered below on desktop, 2 cols on tablet, 1 on mobile */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-6">
            {visibleCategories.map((cat, idx) => {
              const imgSrc = getServiceCategoryImage(cat.slug, cat.image);
              const isSecondRowCenteredStart =
                visibleCategories.length === 5 && idx === 3;
              return (
                <article
                  key={cat.id}
                  id={cat.slug}
                  className={`group lift-card flex scroll-mt-28 flex-col overflow-hidden lg:col-span-2 ${
                    isSecondRowCenteredStart ? "lg:col-start-2" : ""
                  }`}
                >
                  <div className="bg-espresso/5 relative aspect-[4/3] w-full overflow-hidden">
                    {imgSrc ? (
                      <SephImage
                        src={imgSrc}
                        alt={cat.title}
                        fill
                        priority={idx === 0}
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <PhotoFallback />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                    <div>
                      <h2 className="text-espresso group-hover:text-wine font-serif text-xl font-medium transition-colors sm:text-2xl">
                        {cat.title}
                      </h2>
                      {cat.description && (
                        <p className="text-espresso/80 mt-2 line-clamp-3 text-sm leading-relaxed">
                          {cat.description}
                        </p>
                      )}
                      {cat.services.length > 0 && (
                        <ul className="border-espresso/12 mt-4 border-t pt-2">
                          {cat.services.map((svc) => (
                            <li key={svc.id}>
                              <Link
                                href={`/services/${cat.slug}/${svc.slug}`}
                                className="text-espresso hover:text-wine flex min-h-11 items-center justify-between gap-3 py-1.5 text-sm font-medium"
                              >
                                <span>{svc.title}</span>
                                <ArrowRight
                                  aria-hidden="true"
                                  className="text-wine h-4 w-4 shrink-0"
                                />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <CmsCopy html={cmsPage?.html} />

      <CtaBandSection
        heading={tHome("ctaBandHeading")}
        body={tHome("ctaBandBody")}
        buttonLabel={tHome("ctaBandButton")}
      />
    </>
  );
}

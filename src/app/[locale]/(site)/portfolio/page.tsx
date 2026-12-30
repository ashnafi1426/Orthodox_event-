import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { PortfolioCategory } from "@/generated/prisma/client";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import {
  getPublicPortfolioList,
  parsePortfolioCategory,
} from "@/modules/portfolio/public-portfolio";
import { getSiteImages } from "@/modules/content/site-images";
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
import { CtaBandSection } from "@/components/sections/home/CtaBandSection";
import { cn } from "@/lib/cn";

const CATEGORIES: PortfolioCategory[] = [
  "ORTHODOX_WEDDING",
  "BAPTISM_CHRISTENING",
  "RELIGIOUS_CELEBRATION",
  "FAMILY_EVENT",
  "CHURCH_EVENT",
  "CORPORATE_INSTITUTIONAL",
];

const getCachedUnpermittedCount = unstable_cache(
  async () =>
    db.portfolioProject
      .count({
        where: {
          deletedAt: null,
          status: "PUBLISHED",
          clientPermissionGranted: false,
        },
      })
      .catch(() => 0),
  ["public-portfolio-unpermitted-count"],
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
    namespace: "portfolio",
  });

  return buildCmsPageMetadata({
    key: "portfolio",
    locale: resolvedLocale,
    pathname: "/portfolio",
    title: `${t("title")} | SEPHÉLIA Orthodox Events`,
    description: t("intro"),
  });
}

export default async function PortfolioListPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const sp = await searchParams;
  const activeCategory = parsePortfolioCategory(sp.category);
  const rawPage = Number(sp.page ?? "1");
  const currentPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const [
    tNav,
    tPortfolio,
    tHome,
    tCommon,
    list,
    siteImages,
    cmsPage,
    unpermittedPublishedCount,
  ] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "portfolio" }),
    getTranslations({ locale: resolvedLocale, namespace: "home" }),
    getTranslations({ locale: resolvedLocale, namespace: "common" }),
    getPublicPortfolioList({
      locale: resolvedLocale,
      category: activeCategory,
      page: currentPage,
    }),
    getSiteImages(),
    getCmsPage("portfolio", resolvedLocale),
    getCachedUnpermittedCount(),
  ]);

  const allPublishedHavePermission =
    list.total > 0 && unpermittedPublishedCount === 0;

  const previewItems = [
    {
      image: siteImages.weddingsTeklil,
      category: tHome("sampleCard1Category"),
      title: tHome("sampleCard1Title"),
      description: tHome("sampleCard1Desc"),
    },
    {
      image: siteImages.celebrationsHero,
      category: tHome("sampleCard2Category"),
      title: tHome("sampleCard2Title"),
      description: tHome("sampleCard2Desc"),
    },
    {
      image: siteImages.aboutVision,
      category: tHome("sampleCard3Category"),
      title: tHome("sampleCard3Title"),
      description: tHome("sampleCard3Desc"),
    },
    {
      image: siteImages.weddingsReception,
      category: tHome("sampleCard4Category"),
      title: tHome("sampleCard4Title"),
      description: tHome("sampleCard4Desc"),
    },
  ];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("portfolio"), url: `${siteUrl}/${resolvedLocale}/portfolio` },
  ]);

  const buildFilterHref = (cat: PortfolioCategory | null, page = 1) => {
    const qs = new URLSearchParams();
    if (cat) qs.set("category", cat);
    if (page > 1) qs.set("page", String(page));
    const str = qs.toString();
    return str ? `/portfolio?${str}` : "/portfolio";
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageHero
        compact
        eyebrow={tPortfolio("eyebrow")}
        title={tPortfolio("title")}
        intro={allPublishedHavePermission ? tPortfolio("intro") : undefined}
        imageSrc={cmsPage?.heroImage || siteImages.celebrationsHero}
      />

      <section className="bg-warm-ivory-soft py-14 md:py-20">
        <Container>
          {/* URL-based Category Filter Tabs */}
          <nav
            aria-label={tPortfolio("filterLabel")}
            className="filter-row mb-10"
          >
            <Link
              href={buildFilterHref(null, 1)}
              className={cn(
                "focus-visible:ring-wine inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none sm:text-sm",
                !activeCategory
                  ? "border-wine bg-wine text-ivory"
                  : "border-espresso/55 bg-ivory text-espresso hover:border-wine hover:bg-espresso/5"
              )}
            >
              {tPortfolio("filterAll")}
            </Link>

            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <Link
                  key={cat}
                  href={buildFilterHref(cat, 1)}
                  className={cn(
                    "focus-visible:ring-wine inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none sm:text-sm",
                    isActive
                      ? "border-wine bg-wine text-ivory"
                      : "border-espresso/55 bg-ivory text-espresso hover:border-wine hover:bg-espresso/5"
                  )}
                >
                  {tPortfolio(`cat${cat}`)}
                </Link>
              );
            })}
          </nav>

          {list.items.length === 0 ? (
            activeCategory ? (
              <div className="border-espresso/20 bg-ivory text-espresso/75 rounded-xl border border-dashed p-10 text-center text-sm">
                {tPortfolio("emptyState")}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {previewItems.map((preview, idx) => (
                  <article
                    key={preview.image}
                    className="group lift-card flex flex-col overflow-hidden"
                  >
                    <div className="bg-espresso/5 relative aspect-[4/3] w-full overflow-hidden">
                      <SephImage
                        src={preview.image}
                        alt={`${preview.category} – ${tCommon("sampleImage")} ${idx + 1}`}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      <span className="bg-espresso/85 text-ivory absolute bottom-2.5 left-2.5 rounded-sm px-2.5 py-1 text-xs font-medium">
                        {tCommon("sampleImage")}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <span className="text-wine text-xs font-semibold tracking-wider uppercase">
                        {preview.category}
                      </span>
                      <h2 className="text-espresso text-xl">{preview.title}</h2>
                      <p className="text-espresso/75 text-sm">
                        {preview.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {list.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/portfolio/${item.slug}`}
                  className="group lift-card focus-visible:ring-wine flex flex-col overflow-hidden focus-visible:ring-2 focus-visible:outline-none"
                >
                  <div className="bg-espresso/5 relative aspect-[4/3] w-full overflow-hidden">
                    {item.imageUrl ? (
                      <SephImage
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <PhotoFallback />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5 p-6">
                    <span className="text-wine text-xs font-semibold tracking-wider uppercase">
                      {tPortfolio(`cat${item.category}`)}
                    </span>
                    <h2 className="text-espresso group-hover:text-wine text-2xl transition-colors">
                      {item.title}
                    </h2>
                    {(item.location || item.eventDate) && (
                      <p className="text-espresso/75 text-xs">
                        {[item.location, item.eventDate]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    {item.concept && (
                      <p className="text-espresso/80 mt-1 text-sm">
                        {item.concept}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {list.totalPages > 1 && (
            <nav
              aria-label={tPortfolio("paginationLabel")}
              className="mt-12 flex items-center justify-center gap-2"
            >
              {Array.from({ length: list.totalPages }, (_, i) => i + 1).map(
                (p) => (
                  <Link
                    key={p}
                    href={buildFilterHref(activeCategory, p)}
                    aria-current={p === list.page ? "page" : undefined}
                    className={cn(
                      "focus-visible:ring-wine inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border text-sm font-medium focus-visible:ring-2 focus-visible:outline-none",
                      p === list.page
                        ? "border-wine bg-wine text-ivory"
                        : "border-espresso/55 bg-ivory text-espresso hover:bg-espresso/5"
                    )}
                  >
                    {p}
                  </Link>
                )
              )}
            </nav>
          )}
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

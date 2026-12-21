import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { PortfolioCategory } from "@/generated/prisma/client";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import {
  getPublicPortfolioList,
  parsePortfolioCategory,
} from "@/modules/portfolio/public-portfolio";
import { getSiteImages } from "@/modules/content/site-images";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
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

  return buildLocalizedMetadata({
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

  const [tNav, tPortfolio, tHome, list, siteImages] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "portfolio" }),
    getTranslations({ locale: resolvedLocale, namespace: "home" }),
    getPublicPortfolioList({
      locale: resolvedLocale,
      category: activeCategory,
      page: currentPage,
    }),
    getSiteImages(),
  ]);

  const previewItems = [
    { image: siteImages.weddingsTeklil, category: "Orthodox Weddings" },
    { image: siteImages.celebrationsHero, category: "Religious Celebrations" },
    { image: siteImages.aboutVision, category: "Family & Private Events" },
    { image: siteImages.weddingsReception, category: "Event Production" },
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

      <section className="bg-warm-ivory pt-10 pb-16 md:pt-12 md:pb-20">
        <Container>
          <header className="max-w-2xl">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {tPortfolio("eyebrow")}
            </p>
            <h1 className="text-dark-espresso mt-2 font-serif text-4xl leading-[1.12] font-medium sm:text-5xl">
              {tPortfolio("title")}
            </h1>
            {tPortfolio("intro") && (
              <p className="text-dark-espresso-muted mt-3 text-base leading-relaxed sm:text-lg">
                {tPortfolio("intro")}
              </p>
            )}
          </header>

          {/* URL-based Category Filter Tabs */}
          <nav
            aria-label="Portfolio categories"
            className="border-warm-ivory-border mt-8 mb-10 flex flex-wrap gap-2 border-b pb-6"
          >
            <Link
              href={buildFilterHref(null, 1)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors",
                !activeCategory
                  ? "border-royal-wine bg-royal-wine text-warm-ivory"
                  : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine hover:bg-warm-ivory-muted"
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
                    "inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors",
                    isActive
                      ? "border-royal-wine bg-royal-wine text-warm-ivory"
                      : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine hover:bg-warm-ivory-muted"
                  )}
                >
                  {tPortfolio(`cat${cat}`)}
                </Link>
              );
            })}
          </nav>

          {list.items.length === 0 ? (
            activeCategory ? (
              <div className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted rounded-xl border border-dashed p-10 text-center text-sm">
                {tPortfolio("emptyState")}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {previewItems.map((preview, idx) => (
                  <article
                    key={preview.image}
                    className="group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs"
                  >
                    <div className="bg-warm-ivory-muted relative aspect-[4/3] w-full overflow-hidden">
                      <SephImage
                        src={preview.image}
                        alt={`${preview.category} preview ${idx + 1}`}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <Badge variant="neutral" className="w-fit rounded-full">
                        {preview.category}
                      </Badge>
                      <h2 className="text-dark-espresso font-serif text-xl font-medium">
                        {tHome("portfolioPlaceholderTitle")}
                      </h2>
                      <p className="text-dark-espresso-muted text-sm">
                        {tHome("portfolioPlaceholderDesc")}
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
                  className="group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="bg-warm-ivory-muted relative aspect-[4/3] w-full overflow-hidden">
                    {item.imageUrl ? (
                      <SephImage
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="text-dark-espresso-muted flex h-full items-end p-4 text-xs">
                        [PLACEHOLDER – photo]
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5 p-6">
                    <Badge variant="neutral" className="w-fit rounded-full">
                      {tPortfolio(`cat${item.category}`)}
                    </Badge>
                    <h2 className="text-dark-espresso group-hover:text-royal-wine font-serif text-2xl font-medium transition-colors">
                      {item.title}
                    </h2>
                    {(item.location || item.eventDate) && (
                      <p className="text-dark-espresso-muted text-xs">
                        {[item.location, item.eventDate]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    {item.concept && (
                      <p className="text-dark-espresso-muted mt-1 text-sm">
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
              aria-label="Portfolio pagination"
              className="mt-12 flex items-center justify-center gap-2"
            >
              {Array.from({ length: list.totalPages }, (_, i) => i + 1).map(
                (p) => (
                  <Link
                    key={p}
                    href={buildFilterHref(activeCategory, p)}
                    aria-current={p === list.page ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border text-sm font-medium",
                      p === list.page
                        ? "border-royal-wine bg-royal-wine text-warm-ivory"
                        : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:bg-warm-ivory-muted"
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

      <CtaBandSection
        heading={tHome("ctaBandHeading")}
        body={tHome("ctaBandBody")}
        buttonLabel={tHome("ctaBandButton")}
      />
    </>
  );
}

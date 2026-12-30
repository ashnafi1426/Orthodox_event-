import { getSiteImages } from "@/modules/content/site-images";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Check } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getSampleInvitationData } from "@/modules/invitations/layout";
import {
  getPublicInvitationCategories,
  getPublicInvitationTemplates,
} from "@/modules/invitations/public";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { PageHero } from "@/components/sections/PageHero";
import { StepGrid } from "@/components/ui/StepGrid";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CmsCopy } from "@/components/ui/CmsCopy";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

const LOCALE_BADGE: Record<AppLocale, string> = {
  en: "EN",
  am: "አማርኛ",
  om: "Afaan Oromoo",
};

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
    namespace: "invitations",
  });

  return buildCmsPageMetadata({
    key: "invitations",
    locale: resolvedLocale,
    pathname: "/invitations",
    title: `${t("title")} | SEPHÉLIA Orthodox Events`,
    description: t("intro"),
  });
}

export default async function InvitationsCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    lang?: string;
    style?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const activeCategory = sp.category?.trim() || "all";
  const activeLang =
    sp.lang === "en" || sp.lang === "am" || sp.lang === "om" ? sp.lang : "all";
  const activeStyle = sp.style?.trim() || "all";
  const currentPage = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const pageSize = 9;

  const needsFilteredQuery = activeLang !== "all" || activeStyle !== "all";
  const [
    tNav,
    tInv,
    cmsPage,
    siteImages,
    categories,
    allCategoryTemplates,
    filteredTemplatesRaw,
  ] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "invitations" }),
    getCmsPage("invitations", resolvedLocale),
    getSiteImages(),
    getPublicInvitationCategories(resolvedLocale),
    getPublicInvitationTemplates({
      locale: resolvedLocale,
      categorySlug: activeCategory,
    }),
    needsFilteredQuery
      ? getPublicInvitationTemplates({
          locale: resolvedLocale,
          categorySlug: activeCategory,
          lang: activeLang,
          style: activeStyle,
        })
      : Promise.resolve(null),
  ]);
  const filteredTemplates = filteredTemplatesRaw ?? allCategoryTemplates;

  const availableStyles = Array.from(
    new Set(allCategoryTemplates.flatMap((t) => t.styleTags))
  ).sort();

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTemplates.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const templates = filteredTemplates.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const buildFilterHref = (overrides: {
    category?: string;
    lang?: string;
    style?: string;
    page?: number;
  }) => {
    const nextCat = overrides.category ?? activeCategory;
    const nextLang = overrides.lang ?? activeLang;
    const nextStyle = overrides.style ?? activeStyle;
    const nextPage = overrides.page ?? 1;
    const qs = new URLSearchParams();
    if (nextCat !== "all") qs.set("category", nextCat);
    if (nextLang !== "all") qs.set("lang", nextLang);
    if (nextStyle !== "all") qs.set("style", nextStyle);
    if (nextPage > 1) qs.set("page", String(nextPage));
    const qStr = qs.toString();
    return qStr ? `/invitations?${qStr}` : "/invitations";
  };

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sephelia.com";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tInv("title"), url: `${siteUrl}/${resolvedLocale}/invitations` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 1. Banner + 3-Card Invitation Showcase */}
      <PageHero
        eyebrow={tInv("eyebrow")}
        title={tInv("title")}
        intro={tInv("intro")}
        imageSrc={cmsPage?.heroImage || siteImages.homeIntroDetail}
        media={
          <div className="glass-panel p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
              <div className="border-antique-gold/40 bg-warm-ivory hidden aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:flex sm:-rotate-3 lg:p-5">
                <span className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
                  {tInv("sampleIvory")}
                </span>
                <div className="space-y-1.5">
                  <p className="text-dark-espresso font-serif text-lg font-medium">
                    {tInv("sampleFamily")}
                  </p>
                  <p className="text-dark-espresso-muted text-xs">
                    {tInv("sampleDateVenue")}
                  </p>
                </div>
                <span className="bg-antique-gold/60 mx-auto h-px w-8" />
              </div>

              <div className="border-dark-espresso bg-warm-ivory mx-auto w-full max-w-[230px] rounded-[24px] border-4 p-4 text-center shadow-lg">
                <div className="bg-dark-espresso/20 mx-auto mb-3 h-1 w-10 rounded-full" />
                <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
                  SEPHÉLIA
                </p>
                <p className="text-dark-espresso mt-3 font-serif text-xl leading-tight font-medium">
                  {tInv("sampleNames")}
                </p>
                <p className="text-dark-espresso-muted mt-2 text-xs">
                  {tInv("sampleDateChurchVenue")}
                </p>
                <div className="bg-royal-wine text-warm-ivory mt-4 inline-block rounded-md px-4 py-1.5 text-xs font-medium">
                  {tInv("sampleRsvp")}
                </div>
              </div>

              <div className="border-antique-gold/30 bg-royal-wine text-warm-ivory hidden aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:flex sm:rotate-3 lg:p-5">
                <span className="text-warm-ivory/90 text-xs font-semibold tracking-[0.16em] uppercase">
                  {tInv("sampleWine")}
                </span>
                <div className="space-y-1.5">
                  <p className="text-warm-ivory font-serif text-lg font-medium">
                    {tInv("sampleDay")}
                  </p>
                  <p className="text-warm-ivory/95 text-xs">
                    {tInv("sampleDateVenue")}
                  </p>
                </div>
                <span className="bg-antique-gold/60 mx-auto h-px w-8" />
              </div>
            </div>
          </div>
        }
      >
        <ul className="text-ivory/90 space-y-2.5 text-sm">
          {tInv("featuresLine")
            .split(" · ")
            .map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <Check
                  className="text-gold mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
        </ul>
        <div className="pt-1">
          <a
            href="#templates"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            <span>{tInv("browseButton")}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </PageHero>

      <CmsCopy html={cmsPage?.html} />

      {/* 2. How Digital Invitations Work */}
      <section className="bg-dark-espresso brand-pattern text-warm-ivory py-16 md:py-24">
        <Container>
          <StepGrid
            columns={4}
            tone="dark"
            titleAs="h2"
            items={[
              {
                title: tInv("step1Title"),
                description: tInv("step1Desc"),
              },
              {
                title: tInv("step2Title"),
                description: tInv("step2Desc"),
              },
              {
                title: tInv("step3Title"),
                description: tInv("step3Desc"),
              },
              {
                title: tInv("step4Title"),
                description: tInv("step4Desc"),
              },
            ]}
          />
        </Container>
      </section>

      {/* 3. Category Filter & Templates Catalog */}
      <section id="templates" className="bg-warm-ivory-soft py-16 md:py-24">
        <Container>
          {/* Category, Language & Style Filter Tabs */}
          <div className="mb-10 space-y-4 md:mb-12">
            <nav aria-label={tInv("title")} className="filter-row">
              <Link
                href={buildFilterHref({ category: "all", page: 1 })}
                className={cn(
                  "focus-visible:ring-wine inline-flex min-h-11 items-center rounded-full border px-5 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  activeCategory === "all"
                    ? "border-wine bg-wine text-ivory"
                    : "border-espresso/55 bg-ivory text-espresso hover:border-wine"
                )}
              >
                {tInv("filterAll")}
              </Link>
              {categories.map((cat) => {
                const isActive = activeCategory === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={buildFilterHref({ category: cat.slug, page: 1 })}
                    className={cn(
                      "focus-visible:ring-wine inline-flex min-h-11 items-center rounded-full border px-5 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                      isActive
                        ? "border-wine bg-wine text-ivory"
                        : "border-espresso/55 bg-ivory text-espresso hover:border-wine"
                    )}
                  >
                    {cat.title}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              {(["all", "en", "am", "om"] as const).map((langOpt) => {
                const isActive = activeLang === langOpt;
                return (
                  <Link
                    key={langOpt}
                    href={buildFilterHref({ lang: langOpt, page: 1 })}
                    className={cn(
                      "focus-visible:ring-wine inline-flex min-h-9 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                      isActive
                        ? "border-espresso bg-espresso text-ivory"
                        : "border-espresso/30 bg-ivory text-espresso hover:border-wine"
                    )}
                  >
                    {langOpt === "all"
                      ? tInv("filterAll")
                      : LOCALE_BADGE[langOpt]}
                  </Link>
                );
              })}

              {availableStyles.length > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className="bg-espresso/20 mx-1 h-4 w-px"
                  />
                  <Link
                    href={buildFilterHref({ style: "all", page: 1 })}
                    className={cn(
                      "focus-visible:ring-wine inline-flex min-h-9 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                      activeStyle === "all"
                        ? "border-espresso bg-espresso text-ivory"
                        : "border-espresso/30 bg-ivory text-espresso hover:border-wine"
                    )}
                  >
                    {tInv("filterAll")}
                  </Link>
                  {availableStyles.map((styleTag) => {
                    const isActive = activeStyle === styleTag;
                    return (
                      <Link
                        key={styleTag}
                        href={buildFilterHref({ style: styleTag, page: 1 })}
                        className={cn(
                          "focus-visible:ring-wine inline-flex min-h-9 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                          isActive
                            ? "border-espresso bg-espresso text-ivory"
                            : "border-espresso/30 bg-ivory text-espresso hover:border-wine"
                        )}
                      >
                        {styleTag}
                      </Link>
                    );
                  })}
                </>
              )}
            </div>
          </div>

          {/* Templates Grid */}
          {templates.length === 0 ? (
            <div className="border-espresso/12 bg-ivory text-espresso/75 rounded-xl border p-10 text-center text-sm">
              {tInv("emptyState")}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((tpl) => (
                <article
                  key={tpl.id}
                  className="group lift-card flex flex-col overflow-hidden"
                >
                  <div className="bg-warm-ivory-muted/60 p-4">
                    {tpl.previewImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={tpl.previewImage}
                        alt={tpl.title}
                        className="aspect-[4/3] w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="pointer-events-none max-h-64 overflow-hidden rounded-lg">
                        <div className="origin-top scale-[0.82]">
                          <InvitationRenderer
                            locale={resolvedLocale}
                            layoutConfig={{
                              ...tpl.layoutConfig,
                              slots: {
                                ...tpl.layoutConfig.slots,
                                showRsvpSection: false,
                                showMapLink: false,
                                showMessage: false,
                              },
                            }}
                            data={getSampleInvitationData(
                              resolvedLocale,
                              tpl.categorySlug
                            )}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-royal-wine text-xs font-semibold tracking-[0.14em] uppercase">
                      {tpl.categoryTitle}
                    </p>
                    <h2 className="text-dark-espresso group-hover:text-royal-wine mt-2 font-serif text-xl font-medium transition-colors">
                      {tpl.title}
                    </h2>
                    {tpl.description && (
                      <p className="text-dark-espresso-muted mt-2 flex-1 text-sm leading-relaxed">
                        {tpl.description}
                      </p>
                    )}

                    {/* Language Badges */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tpl.supportedLocales.map((loc) => (
                        <Badge key={loc} variant="gold">
                          {LOCALE_BADGE[loc]}
                        </Badge>
                      ))}
                      {tpl.styleTags.map((tag) => (
                        <Badge key={tag} variant="neutral">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="border-warm-ivory-border mt-5 border-t pt-4">
                      <Link
                        href={`/invitations/${tpl.slug}`}
                        className="text-royal-wine inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline"
                      >
                        <span>{tInv("previewDesign")}</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-10 flex items-center justify-center gap-2"
            >
              {safePage > 1 && (
                <Link
                  href={buildFilterHref({ page: safePage - 1 })}
                  className="border-espresso/40 bg-ivory text-espresso hover:border-wine inline-flex min-h-10 items-center rounded-sm border px-4 text-xs font-medium"
                >
                  ←
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildFilterHref({ page: p })}
                  aria-current={p === safePage ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 min-w-10 items-center justify-center rounded-sm border px-3 text-xs font-semibold tabular-nums",
                    p === safePage
                      ? "border-wine bg-wine text-ivory"
                      : "border-espresso/30 bg-ivory text-espresso hover:border-wine"
                  )}
                >
                  {p}
                </Link>
              ))}
              {safePage < totalPages && (
                <Link
                  href={buildFilterHref({ page: safePage + 1 })}
                  className="border-espresso/40 bg-ivory text-espresso hover:border-wine inline-flex min-h-10 items-center rounded-sm border px-4 text-xs font-medium"
                >
                  →
                </Link>
              )}
            </nav>
          )}
        </Container>
      </section>
    </>
  );
}

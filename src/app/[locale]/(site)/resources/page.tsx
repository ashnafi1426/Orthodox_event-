import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import type { BlogKind } from "@/generated/prisma/client";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getPublicResourcesList } from "@/modules/content/public-resources";
import { getSiteImages } from "@/modules/content/site-images";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { PageHero } from "@/components/sections/PageHero";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { CmsCopy } from "@/components/ui/CmsCopy";
import { Container } from "@/components/ui/Container";
import { SephImage } from "@/components/ui/SephImage";
import { cn } from "@/lib/cn";

const KINDS: BlogKind[] = ["GUIDE", "CHECKLIST", "ARTICLE", "FAQ"];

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
    namespace: "resources",
  });

  return buildCmsPageMetadata({
    key: "resources",
    locale: resolvedLocale,
    pathname: "/resources",
    title: `${t("title")} | SEPHÉLIA Orthodox Events`,
    description: t("intro"),
  });
}

export default async function ResourcesHubPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ kind?: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const sp = await searchParams;
  const requestedKind = sp.kind?.toUpperCase() as BlogKind | undefined;
  const activeKind =
    requestedKind && KINDS.includes(requestedKind) ? requestedKind : null;

  const [tCommon, tNav, tRes, tInv, items, siteImages, cmsPage] =
    await Promise.all([
      getTranslations({ locale: resolvedLocale, namespace: "common" }),
      getTranslations({ locale: resolvedLocale, namespace: "nav" }),
      getTranslations({ locale: resolvedLocale, namespace: "resources" }),
      getTranslations({ locale: resolvedLocale, namespace: "invitations" }),
      getPublicResourcesList(resolvedLocale, activeKind),
      getSiteImages(),
      getCmsPage("resources", resolvedLocale),
    ]);

  const fallbackCoverImages = [
    siteImages.homeIntroDetail,
    siteImages.aboutVision,
    siteImages.celebrationsHero,
    siteImages.weddingsTeklil,
    siteImages.aboutMission,
    siteImages.weddingsReception,
  ];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("resources"), url: `${siteUrl}/${resolvedLocale}/resources` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 1. Photo banner */}
      <PageHero
        eyebrow={tRes("eyebrow")}
        title={tRes("title")}
        intro={tRes("intro")}
        imageSrc={cmsPage?.heroImage || siteImages.homeIntroDetail}
        imageAlt={""}
        media={
          <div className="glass-panel p-6 sm:p-8">
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
              <div className="border-antique-gold/40 bg-warm-ivory hidden aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:flex sm:-rotate-2">
                <span className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
                  {tRes("cardGuide")}
                </span>
                <div className="space-y-1">
                  <p className="text-dark-espresso font-serif text-base font-medium">
                    {tRes("cardChecklist")}
                  </p>
                  <p className="text-dark-espresso-muted text-xs">
                    {tRes("cardChecklistNote")}
                  </p>
                </div>
                <span className="bg-antique-gold/60 mx-auto h-px w-8" />
              </div>

              <div className="border-dark-espresso bg-warm-ivory mx-auto w-full max-w-[210px] rounded-[22px] border-4 p-4 text-center shadow-lg">
                <div className="bg-dark-espresso/20 mx-auto mb-2.5 h-1 w-10 rounded-full" />
                <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
                  SEPHÉLIA
                </p>
                <p className="text-dark-espresso mt-2 font-serif text-lg leading-tight font-medium">
                  {tInv("sampleNames")}
                </p>
                <p className="text-dark-espresso-muted mt-1.5 text-xs">
                  EN · አማርኛ · Oromoo
                </p>
                <div className="bg-royal-wine text-warm-ivory mt-3 inline-block rounded-md px-4 py-1.5 text-xs font-medium">
                  {tInv("sampleRsvp")}
                </div>
              </div>

              <div className="border-antique-gold/30 bg-royal-wine text-warm-ivory hidden aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:flex sm:rotate-2">
                <span className="text-warm-ivory/90 text-xs font-semibold tracking-[0.16em] uppercase">
                  {tRes("cardInvitation")}
                </span>
                <div className="space-y-1">
                  <p className="text-warm-ivory font-serif text-base font-medium">
                    {tRes("cardInvitationTitle")}
                  </p>
                  <p className="text-warm-ivory/85 text-xs">
                    {tRes("cardLanguages")}
                  </p>
                </div>
                <span className="bg-antique-gold/60 mx-auto h-px w-8" />
              </div>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
          <Link
            href="/invitations"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            {tNav("invitations")}
          </Link>
          <a
            href="#guides"
            className="border-warm-ivory/60 text-warm-ivory hover:bg-warm-ivory hover:text-dark-espresso inline-flex min-h-12 items-center justify-center rounded-sm border px-7 py-3.5 text-base font-semibold transition-colors"
          >
            {tNav("resources")}
          </a>
        </div>
      </PageHero>

      <CmsCopy html={cmsPage?.html} />

      {/* 2. Guides & Planning Resources */}
      <section id="guides" className="bg-warm-ivory-soft py-16 md:py-24">
        <Container>
          <nav
            aria-label={tRes("filterLabel")}
            className="filter-row mb-10 md:mb-12"
          >
            <Link
              href="/resources"
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors",
                !activeKind
                  ? "border-royal-wine bg-royal-wine text-warm-ivory"
                  : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine hover:bg-warm-ivory-muted"
              )}
            >
              {tRes("filterAll")}
            </Link>
            {KINDS.map((k) => (
              <Link
                key={k}
                href={`/resources?kind=${k}`}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors",
                  activeKind === k
                    ? "border-royal-wine bg-royal-wine text-warm-ivory"
                    : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine hover:bg-warm-ivory-muted"
                )}
              >
                {tRes(`kind${k}`)}
              </Link>
            ))}
          </nav>

          {items.length === 0 && (
            <p className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted rounded-xl border p-8 text-center text-sm">
              {tRes("empty")}
            </p>
          )}

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => {
              const imgSrc =
                item.coverImage ||
                fallbackCoverImages[idx % fallbackCoverImages.length]!;
              return (
                <Link
                  key={item.id}
                  href={`/resources/${item.slug}`}
                  className="group lift-card flex flex-col overflow-hidden"
                >
                  <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden">
                    <SephImage
                      src={imgSrc}
                      alt={item.title}
                      fill
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <Badge variant="wine" className="rounded-full">
                          {tRes(`kind${item.kind}`)}
                        </Badge>
                        <span className="text-dark-espresso-muted text-xs">
                          {item.categoryTitle}
                        </span>
                      </div>
                      <h2 className="text-dark-espresso group-hover:text-royal-wine font-serif text-xl font-medium transition-colors sm:text-2xl">
                        {item.title}
                      </h2>
                      {item.excerpt && (
                        <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                          {item.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="text-royal-wine mt-6 flex items-center gap-2 text-sm font-medium">
                      <span>{tCommon("learnMore")}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Frequently Asked Questions */}
      <section className="bg-warm-ivory py-16 md:py-24">
        <Container size="narrow">
          <div className="mb-10 text-center">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {tRes("kindFAQ")}
            </p>
            <h2 className="text-dark-espresso mt-3 text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
              {tRes("faqHeading")}
            </h2>
          </div>

          <Accordion
            items={([1, 2, 3, 4] as const).map((n) => ({
              id: `faq-${n}`,
              question: tRes(`faq${n}Q`),
              answer: tRes(`faq${n}A`),
            }))}
          />

          <div className="mt-10 flex justify-center">
            <Link
              href="/contact#consultation"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
              })}
            >
              <span>{tCommon("requestConsultation")}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}

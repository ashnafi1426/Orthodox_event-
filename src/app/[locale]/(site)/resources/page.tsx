import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import type { BlogKind } from "@/generated/prisma/client";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getPublicResourcesList } from "@/modules/content/public-resources";
import { getSiteImages } from "@/modules/content/site-images";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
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

  return buildLocalizedMetadata({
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

  const [tCommon, tNav, tRes, items, siteImages] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "common" }),
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "resources" }),
    getPublicResourcesList(resolvedLocale, activeKind),
    getSiteImages(),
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

      {/* 1. Dark Espresso Hero + Invitation Preview */}
      <section className="bg-dark-espresso text-warm-ivory py-14 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-antique-gold text-xs font-semibold tracking-[0.22em] uppercase">
                {tRes("eyebrow")}
              </p>
              <h1 className="text-warm-ivory font-serif text-4xl leading-[1.12] font-medium tracking-tight sm:text-5xl">
                {tRes("title")}
              </h1>
              <p className="text-warm-ivory-muted max-w-xl text-base leading-relaxed sm:text-lg">
                {tRes("intro")}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/invitations"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
                >
                  {tNav("invitations")}
                </Link>
                <a
                  href="#guides"
                  className="border-warm-ivory/45 text-warm-ivory hover:bg-warm-ivory/10 inline-flex min-h-11 items-center justify-center rounded-md border px-6 py-3 text-sm font-medium transition-colors"
                >
                  {tNav("resources")}
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="border-warm-ivory-border/20 bg-warm-ivory-muted/95 rounded-2xl border p-6 sm:p-8">
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
                  <div className="border-antique-gold/40 bg-warm-ivory flex aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:-rotate-2">
                    <span className="text-royal-wine text-[10px] font-semibold tracking-[0.16em] uppercase">
                      Guide
                    </span>
                    <div className="space-y-1">
                      <p className="text-dark-espresso font-serif text-base font-medium">
                        Wedding Checklist
                      </p>
                      <p className="text-dark-espresso-muted text-[11px]">
                        Teklil &amp; Melse
                      </p>
                    </div>
                    <span className="bg-antique-gold/60 mx-auto h-px w-8" />
                  </div>

                  <div className="border-dark-espresso bg-warm-ivory mx-auto w-full max-w-[210px] rounded-[22px] border-4 p-4 text-center shadow-lg">
                    <div className="bg-dark-espresso/20 mx-auto mb-2.5 h-1 w-10 rounded-full" />
                    <p className="text-royal-wine text-[9px] font-semibold tracking-[0.18em] uppercase">
                      SEPHÉLIA
                    </p>
                    <p className="text-dark-espresso mt-2 font-serif text-lg leading-tight font-medium">
                      [Couple Names]
                    </p>
                    <p className="text-dark-espresso-muted mt-1.5 text-[11px]">
                      EN · አማርኛ · Oromoo
                    </p>
                    <div className="bg-royal-wine text-warm-ivory mt-3 inline-block rounded-md px-4 py-1.5 text-[11px] font-medium">
                      RSVP Now
                    </div>
                  </div>

                  <div className="border-antique-gold/30 bg-royal-wine text-warm-ivory flex aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:rotate-2">
                    <span className="text-warm-ivory/90 text-[10px] font-semibold tracking-[0.16em] uppercase">
                      Invitation
                    </span>
                    <div className="space-y-1">
                      <p className="text-warm-ivory font-serif text-base font-medium">
                        የሰርግ ጥሪ
                      </p>
                      <p className="text-warm-ivory/85 text-[11px]">
                        Ge&apos;ez Ready
                      </p>
                    </div>
                    <span className="bg-antique-gold/60 mx-auto h-px w-8" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Guides & Planning Resources */}
      <section id="guides" className="bg-warm-ivory py-16 md:py-20">
        <Container>
          <nav
            aria-label="Resource categories"
            className="border-warm-ivory-border mb-10 flex flex-wrap gap-2.5 border-b pb-6"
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

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => {
              const imgSrc =
                item.coverImage ||
                fallbackCoverImages[idx % fallbackCoverImages.length]!;
              return (
                <Link
                  key={item.id}
                  href={`/resources/${item.slug}`}
                  className="group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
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
      <section className="bg-warm-ivory-soft py-16 md:py-20">
        <Container size="narrow">
          <div className="mb-10 text-center">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {tRes("kindFAQ")}
            </p>
            <h2 className="text-dark-espresso mt-2 font-serif text-3xl font-medium sm:text-4xl">
              Common questions about Orthodox planning
            </h2>
          </div>

          <Accordion
            items={[
              {
                id: "faq-clergy",
                question:
                  "How do you coordinate with our home parish and clergy?",
                answer:
                  "We work directly alongside your family and parish priests to align ceremony dates, fasting calendars, and liturgical preparations.",
              },
              {
                id: "faq-languages",
                question:
                  "Can our digital invitations support Amharic, Oromo, and English?",
                answer:
                  "Yes. Every SEPHÉLIA digital invitation supports English, አማርኛ (Ge'ez script), and Afaan Oromoo with RSVP tracking and map links.",
              },
              {
                id: "faq-fasting",
                question:
                  "Do you provide planning during Tsom (fasting) seasons?",
                answer:
                  "Yes. We coordinate timelines and traditional menus with your caterers to honor Orthodox fasting seasons and feast days.",
              },
              {
                id: "faq-scope",
                question:
                  "What services are included in full wedding coordination?",
                answer:
                  "From church ceremony preparation and vendor logistics to reception design and day-of execution, tailored to your celebration.",
              },
            ]}
          />

          <div className="mt-10 flex justify-center">
            <Link
              href="/contact#consultation"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "gap-2 rounded-md",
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

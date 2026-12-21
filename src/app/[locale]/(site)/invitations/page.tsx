import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getSampleInvitationData } from "@/modules/invitations/layout";
import {
  getPublicInvitationCategories,
  getPublicInvitationTemplates,
} from "@/modules/invitations/public";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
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

  return buildLocalizedMetadata({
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
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const tNav = await getTranslations({
    locale: resolvedLocale,
    namespace: "nav",
  });
  const tInv = await getTranslations({
    locale: resolvedLocale,
    namespace: "invitations",
  });

  const activeCategory = sp.category?.trim() || "all";

  const [categories, templates] = await Promise.all([
    getPublicInvitationCategories(resolvedLocale),
    getPublicInvitationTemplates({
      locale: resolvedLocale,
      categorySlug: activeCategory,
    }),
  ]);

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

      {/* 1. Editorial Hero + 3-Card Invitation Showcase */}
      <section className="bg-warm-ivory pt-10 pb-14 md:pt-12 md:pb-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
                {tInv("eyebrow")}
              </p>
              <h1 className="text-dark-espresso font-serif text-4xl leading-[1.12] font-medium sm:text-5xl">
                {tInv("title")}
              </h1>
              <div className="bg-antique-gold h-px w-10" aria-hidden="true" />
              <p className="text-dark-espresso-muted text-base leading-relaxed sm:text-lg">
                {tInv("intro")}
              </p>
              <p className="text-dark-espresso-muted text-xs tracking-wide">
                Custom names &amp; details · Church &amp; venue map link · RSVP
                · WhatsApp sharing · QR codes
              </p>
              <div className="pt-1">
                <a
                  href="#templates"
                  className={buttonClasses({
                    variant: "primary",
                    size: "lg",
                    className: "gap-2 rounded-md",
                  })}
                >
                  <span>Browse Invitation Designs</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="border-warm-ivory-border bg-warm-ivory-muted/70 rounded-2xl border p-6 sm:p-10">
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
                  <div className="border-antique-gold/40 bg-warm-ivory flex aspect-[3/4] flex-col justify-between rounded-xl border p-5 text-center shadow-sm sm:-rotate-3">
                    <span className="text-royal-wine text-[10px] font-semibold tracking-[0.16em] uppercase">
                      Classic Ivory
                    </span>
                    <div className="space-y-1.5">
                      <p className="text-dark-espresso font-serif text-lg font-medium">
                        A Family Gathering
                      </p>
                      <p className="text-dark-espresso-muted text-[11px]">
                        [Date] · [Venue]
                      </p>
                    </div>
                    <span className="bg-antique-gold/60 mx-auto h-px w-8" />
                  </div>

                  <div className="border-dark-espresso bg-warm-ivory mx-auto w-full max-w-[230px] rounded-[24px] border-4 p-4 text-center shadow-lg">
                    <div className="bg-dark-espresso/20 mx-auto mb-3 h-1 w-10 rounded-full" />
                    <p className="text-royal-wine text-[9px] font-semibold tracking-[0.18em] uppercase">
                      SEPHÉLIA
                    </p>
                    <p className="text-dark-espresso mt-3 font-serif text-xl leading-tight font-medium">
                      [Couple Names]
                    </p>
                    <p className="text-dark-espresso-muted mt-2 text-[11px]">
                      [Date] · [Church &amp; Venue]
                    </p>
                    <div className="bg-royal-wine text-warm-ivory mt-4 inline-block rounded-md px-4 py-1.5 text-[11px] font-medium">
                      RSVP Now
                    </div>
                  </div>

                  <div className="border-antique-gold/30 bg-royal-wine text-warm-ivory flex aspect-[3/4] flex-col justify-between rounded-xl border p-5 text-center shadow-sm sm:rotate-3">
                    <span className="text-warm-ivory/90 text-[10px] font-semibold tracking-[0.16em] uppercase">
                      Royal Wine
                    </span>
                    <div className="space-y-1.5">
                      <p className="text-warm-ivory font-serif text-lg font-medium">
                        A Day of Celebration
                      </p>
                      <p className="text-warm-ivory/95 text-[11px]">
                        [Date] · [Venue]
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

      {/* 2. How Digital Invitations Work */}
      <section className="bg-dark-espresso text-warm-ivory py-14 md:py-16">
        <Container>
          <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "01",
                title: "Choose a Design",
                desc: "Select a template tailored to your ceremony and celebration style.",
              },
              {
                num: "02",
                title: "Share Your Details",
                desc: "Send names, liturgy & reception times, church map links, and photos.",
              },
              {
                num: "03",
                title: "Multilingual Proof",
                desc: "Reviewed in English, አማርኛ, and Afaan Oromoo before publishing.",
              },
              {
                num: "04",
                title: "Share & Track RSVPs",
                desc: "Distribute via WhatsApp or QR code with live guest attendance tracking.",
              },
            ].map((step) => (
              <li
                key={step.num}
                className="border-antique-gold/60 space-y-2 border-t pt-4"
              >
                <span className="text-antique-gold block font-mono text-xs font-medium tracking-wider">
                  {step.num}
                </span>
                <h2 className="text-warm-ivory text-lg font-medium">
                  {step.title}
                </h2>
                <p className="text-warm-ivory-muted text-sm leading-relaxed">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 3. Category Filter & Templates Catalog */}
      <section id="templates" className="bg-warm-ivory py-16 md:py-20">
        <Container>
          {/* Category Filter Tabs */}
          <nav
            aria-label={tInv("title")}
            className="mb-10 flex flex-wrap gap-2.5"
          >
            <Link
              href="/invitations"
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-5 py-2 text-xs font-medium transition-colors",
                activeCategory === "all"
                  ? "border-royal-wine bg-royal-wine text-warm-ivory"
                  : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine"
              )}
            >
              {tInv("filterAll")}
            </Link>
            {categories.map((cat) => {
              const isActive = activeCategory === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/invitations?category=${cat.slug}`}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full border px-5 py-2 text-xs font-medium transition-colors",
                    isActive
                      ? "border-royal-wine bg-royal-wine text-warm-ivory"
                      : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine"
                  )}
                >
                  {cat.title}
                </Link>
              );
            })}
          </nav>

          {/* Templates Grid */}
          {templates.length === 0 ? (
            <div className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted rounded-xl border p-10 text-center text-sm">
              {tInv("emptyState")}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((tpl) => (
                <article
                  key={tpl.id}
                  className="group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="border-warm-ivory-border bg-warm-ivory border-b p-4">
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
        </Container>
      </section>
    </>
  );
}

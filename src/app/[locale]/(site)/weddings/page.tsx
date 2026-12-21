import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { getLocalized } from "@/modules/i18n/localized";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";
import { getSiteImages } from "@/modules/content/site-images";
import { canExposePortfolioMedia } from "@/modules/media/usage";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { ArrowRight } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";
import { WeddingInquiryForm } from "@/components/forms/WeddingInquiryForm";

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

  return buildLocalizedMetadata({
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

  const [tCommon, tNav, tWeddings, weddingsPage, projectsRaw, siteImages] =
    await Promise.all([
      getTranslations({ locale: resolvedLocale, namespace: "common" }),
      getTranslations({ locale: resolvedLocale, namespace: "nav" }),
      getTranslations({ locale: resolvedLocale, namespace: "weddings" }),
      db.page.findFirst({
        where: { key: "weddings", status: "PUBLISHED", deletedAt: null },
        include: { translations: true },
      }),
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
            where: { media: { deletedAt: null, clientApproved: true } },
            orderBy: { order: "asc" },
            take: 1,
            include: { media: true },
          },
        },
      }),
      getSiteImages(),
    ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("weddings"), url: `${siteUrl}/${resolvedLocale}/weddings` },
  ]);

  const pageTrMap: Partial<
    Record<AppLocale, NonNullable<typeof weddingsPage>["translations"][number]>
  > = {};
  for (const tr of weddingsPage?.translations ?? []) {
    pageTrMap[tr.locale] = tr;
  }
  const cmsWeddings = getLocalized(pageTrMap, resolvedLocale).value;
  const cmsHtml = ((cmsWeddings?.body as { html?: string }) ?? {}).html ?? "";
  const hasCustomCmsCopy =
    Boolean(cmsHtml) && !cmsHtml.includes("[PLACEHOLDER");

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

      {/* 1. Dark Espresso Two-Column Hero */}
      <section className="bg-dark-espresso text-warm-ivory py-14 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-antique-gold text-xs font-semibold tracking-[0.22em] uppercase">
                {tWeddings("eyebrow")}
              </p>
              <h1 className="text-warm-ivory font-serif text-4xl leading-[1.12] font-medium tracking-tight sm:text-5xl">
                {tWeddings("planningHeading")}
              </h1>
              <p className="text-warm-ivory-muted max-w-xl text-base leading-relaxed sm:text-lg">
                {tWeddings("intro")}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/services#orthodox-weddings"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
                >
                  {tWeddings("exploreServices")}
                </Link>
                <a
                  href="#wedding-consultation"
                  className="border-warm-ivory/45 text-warm-ivory hover:bg-warm-ivory/10 inline-flex min-h-11 items-center justify-center rounded-md border px-6 py-3 text-sm font-medium transition-colors"
                >
                  {tCommon("requestConsultation")}
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="border-antique-gold/30 bg-dark-espresso-hover overflow-hidden rounded-xl border shadow-lg">
                <SephImage
                  src={siteImages.weddingsHero}
                  alt={tWeddings("heroImageAlt")}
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

      {/* 2. Wedding Experiences (Teklil, Reception & Melse) */}
      <section className="bg-warm-ivory py-16 md:py-20">
        <Container>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {tWeddings("culturalEyebrow")}
            </p>
            <h2 className="text-dark-espresso mt-2 font-serif text-3xl font-medium sm:text-4xl">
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
                className="group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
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
            {hasCustomCmsCopy ? (
              <div
                className="prose prose-base text-dark-espresso-muted max-w-none"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichTextHtml(cmsHtml),
                }}
              />
            ) : (
              <p className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted rounded-xl border p-6 text-center text-sm">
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
        tone="soft"
        centered
      >
        <ol className="grid grid-cols-1 gap-8 text-left sm:grid-cols-2 lg:grid-cols-6">
          {timelineSteps.map((label, idx) => (
            <li
              key={label}
              className="border-antique-gold/70 space-y-2.5 border-t pt-4"
            >
              <span className="text-royal-wine block font-mono text-xs font-semibold">
                0{idx + 1}
              </span>
              <h3 className="text-dark-espresso text-base font-medium">
                {label}
              </h3>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">
          <a
            href="#wedding-consultation"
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
        tone="ivory"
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
                className="group border-warm-ivory-border bg-warm-ivory-soft overflow-hidden rounded-sm border transition-shadow hover:shadow-md"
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
                    <div className="text-dark-espresso-muted flex h-full items-end p-4 text-xs">
                      [PLACEHOLDER – couple photo]
                    </div>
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
        tone="soft"
        containerSize="narrow"
      >
        <WeddingInquiryForm
          turnstileSiteKey={
            process.env.TURNSTILE_SITE_KEY || "1x00000000000000000000AA"
          }
          whatsappNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ""}
        />
      </Section>
    </>
  );
}

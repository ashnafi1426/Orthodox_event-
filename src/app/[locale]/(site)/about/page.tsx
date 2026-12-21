import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { getLocalized } from "@/modules/i18n/localized";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";
import { getSiteImages } from "@/modules/content/site-images";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";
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
  const tAbout = await getTranslations({
    locale: resolvedLocale,
    namespace: "about",
  });

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: "/about",
    title: `${tAbout("title")} | SEPHÉLIA Orthodox Events`,
    description: tAbout("intro"),
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [tNav, tAbout, tHome, aboutPage, teamRaw, siteImages] =
    await Promise.all([
      getTranslations({ locale: resolvedLocale, namespace: "nav" }),
      getTranslations({ locale: resolvedLocale, namespace: "about" }),
      getTranslations({ locale: resolvedLocale, namespace: "home" }),
      db.page.findFirst({
        where: { key: "about", status: "PUBLISHED", deletedAt: null },
        include: { translations: true },
      }),
      db.teamMember.findMany({
        where: { visible: true, deletedAt: null },
        orderBy: { order: "asc" },
        include: { translations: true },
      }),
      getSiteImages(),
    ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("about"), url: `${siteUrl}/${resolvedLocale}/about` },
  ]);

  const pageTrMap: Partial<
    Record<AppLocale, NonNullable<typeof aboutPage>["translations"][number]>
  > = {};
  for (const tr of aboutPage?.translations ?? []) {
    pageTrMap[tr.locale] = tr;
  }
  const cmsAbout = getLocalized(pageTrMap, resolvedLocale).value;
  const cmsHtml = ((cmsAbout?.body as { html?: string }) ?? {}).html ?? "";
  const hasCustomCmsStory =
    Boolean(cmsHtml) && !cmsHtml.includes("[PLACEHOLDER");

  const coreValues = [
    { title: tAbout("value1Title"), desc: tAbout("value1Desc") },
    { title: tAbout("value2Title"), desc: tAbout("value2Desc") },
    { title: tAbout("value3Title"), desc: tAbout("value3Desc") },
    { title: tAbout("value4Title"), desc: tAbout("value4Desc") },
    { title: tAbout("value5Title"), desc: tAbout("value5Desc") },
    { title: tAbout("value6Title"), desc: tAbout("value6Desc") },
  ];

  const teamMembers = teamRaw.map((m) => {
    const trMap: Partial<Record<AppLocale, (typeof m.translations)[number]>> =
      {};
    for (const tr of m.translations) {
      trMap[tr.locale] = tr;
    }
    const localized = getLocalized(trMap, resolvedLocale).value;
    return {
      id: m.id,
      photo: m.photo,
      name: localized?.name ?? "",
      role: localized?.role ?? "",
      bio: localized?.bio ?? "",
    };
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 1. Dark Espresso Hero & Our Story */}
      <section className="bg-dark-espresso text-warm-ivory py-14 md:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-antique-gold text-xs font-semibold tracking-[0.2em] uppercase">
                {tAbout("eyebrow")}
              </p>
              <h1 className="text-warm-ivory font-serif text-4xl leading-[1.12] font-medium sm:text-5xl">
                {tAbout("title")}
              </h1>
              {hasCustomCmsStory ? (
                <div
                  className="prose prose-invert prose-sm text-warm-ivory-muted max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichTextHtml(cmsHtml),
                  }}
                />
              ) : (
                <div className="text-warm-ivory-muted space-y-3 text-base leading-relaxed">
                  <p>{tAbout("storyParagraph1")}</p>
                  <p>{tAbout("storyParagraph2")}</p>
                </div>
              )}
              <div className="border-antique-gold/40 border-t pt-4">
                <blockquote className="font-heading text-antique-gold text-xl leading-snug italic">
                  “{tAbout("storyExcerpt")}”
                </blockquote>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="border-antique-gold/25 bg-dark-espresso-hover relative aspect-[4/3] w-full overflow-hidden rounded-xl border shadow-lg">
                <SephImage
                  src={siteImages.aboutHero}
                  alt={tAbout("heroPhotoPlaceholder")}
                  fill
                  priority
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. The Meaning Behind SEPHÉLIA */}
      <Section tone="soft" containerSize="narrow" centered>
        <h2 className="text-royal-wine font-serif text-3xl font-medium sm:text-4xl">
          {tAbout("meaningHeading")}
        </h2>
        <p className="font-heading text-royal-wine mt-8 text-3xl font-semibold tracking-[0.14em] uppercase sm:text-4xl">
          SEPHÉLIA
        </p>
        <p className="text-dark-espresso mt-2 text-base font-medium tracking-wider">
          ሴፌሊያ
        </p>
        <div
          aria-hidden="true"
          className="bg-antique-gold mx-auto my-6 h-px w-12"
        />
        <p className="text-dark-espresso-muted text-base leading-relaxed">
          {tAbout("meaningBody")}
        </p>
      </Section>

      {/* 3. Heritage, Vision & Mission — 3 Editorial Photo Cards */}
      <Section
        eyebrow={tAbout("storyHeading")}
        heading={tAbout("heritageHeading")}
        tone="ivory"
      >
        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {[
            {
              image: siteImages.aboutHeritage,
              title: tAbout("heritageHeading"),
              body: tAbout("heritageBody"),
            },
            {
              image: siteImages.aboutVision,
              title: tAbout("visionTitle"),
              body: tAbout("visionBody"),
            },
            {
              image: siteImages.aboutMission,
              title: tAbout("missionTitle"),
              body: tAbout("missionBody"),
            },
          ].map((card) => (
            <article
              key={card.title}
              className="border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs"
            >
              <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden">
                <SephImage
                  src={card.image}
                  alt={card.title}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="border-antique-gold/60 flex-1 border-t-2 p-6">
                <h2 className="text-dark-espresso font-serif text-xl font-medium">
                  {card.title}
                </h2>
                <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                  {card.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* 4. Core Values */}
      <Section heading={tAbout("valuesHeading")} tone="soft">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {coreValues.map((val, idx) => (
            <div
              key={val.title}
              className="border-warm-ivory-border bg-warm-ivory rounded-xl border p-6 shadow-xs"
            >
              <p className="text-royal-wine font-mono text-xs font-medium">
                0{idx + 1}
              </p>
              <h3 className="text-dark-espresso mt-2 font-serif text-xl font-medium">
                {val.title}
              </h3>
              <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                {val.desc}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* 5. Our Approach to Orthodox Events */}
      <Section
        heading={tAbout("approachHeading")}
        intro={tAbout("approachBody")}
        tone="ivory"
        containerSize="narrow"
        centered
      >
        <div className="flex justify-center">
          <Link
            href="/services"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            {tNav("services")}
          </Link>
        </div>
      </Section>

      {/* 6. Our Team */}
      <Section heading={tAbout("teamHeading")} tone="soft">
        {teamMembers.length === 0 ? (
          <div className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted rounded-xl border border-dashed p-8 text-center text-sm">
            {tAbout("teamPlaceholder")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <article
                key={member.id}
                className="border-warm-ivory-border bg-warm-ivory overflow-hidden rounded-xl border shadow-xs"
              >
                <div className="bg-warm-ivory-muted relative aspect-[4/3] w-full">
                  {member.photo ? (
                    <SephImage
                      src={member.photo}
                      alt={member.name}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="text-dark-espresso-muted flex h-full items-center justify-center text-xs">
                      [PLACEHOLDER – portrait]
                    </div>
                  )}
                </div>
                <div className="border-antique-gold/60 border-t-2 p-6">
                  <h3 className="text-dark-espresso font-serif text-xl font-medium">
                    {member.name}
                  </h3>
                  <p className="text-royal-wine mt-1 text-xs font-semibold tracking-wider uppercase">
                    {member.role}
                  </p>
                  {member.bio && (
                    <p className="text-dark-espresso-muted mt-3 text-sm leading-relaxed">
                      {member.bio}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>

      <CtaBandSection
        heading={tHome("ctaBandHeading")}
        body={tHome("ctaBandBody")}
        buttonLabel={tHome("ctaBandButton")}
      />
    </>
  );
}

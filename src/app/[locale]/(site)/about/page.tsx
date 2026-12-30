import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { PageHero } from "@/components/sections/PageHero";
import { PhotoFallback } from "@/components/ui/PhotoFallback";
import { getLocalized } from "@/modules/i18n/localized";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getSiteImages } from "@/modules/content/site-images";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { buttonClasses } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";
import { CtaBandSection } from "@/components/sections/home/CtaBandSection";

const getCachedTeamMembers = unstable_cache(
  async () =>
    db.teamMember.findMany({
      where: { visible: true, deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
  ["public-about-team"],
  { revalidate: 300, tags: [CACHE_TAGS.pages] }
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
  const tAbout = await getTranslations({
    locale: resolvedLocale,
    namespace: "about",
  });

  return buildCmsPageMetadata({
    key: "about",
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
      getCmsPage("about", resolvedLocale),
      getCachedTeamMembers().catch(() => []),
      getSiteImages(),
    ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("about"), url: `${siteUrl}/${resolvedLocale}/about` },
  ]);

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

      {/* 1. Photo banner & Our Story */}
      <PageHero
        eyebrow={tAbout("eyebrow")}
        title={tAbout("title")}
        imageSrc={aboutPage?.heroImage || siteImages.aboutHero}
        imageAlt={tAbout("heroPhotoPlaceholder")}
      >
        {aboutPage?.html ? (
          <div
            className="prose prose-invert prose-sm text-ivory/90 max-w-none"
            dangerouslySetInnerHTML={{ __html: aboutPage.html }}
          />
        ) : (
          <div className="text-ivory/90 space-y-3 text-base leading-relaxed">
            <p>{tAbout("storyParagraph1")}</p>
            <p>{tAbout("storyParagraph2")}</p>
          </div>
        )}
        <blockquote className="glass-panel font-heading text-ivory px-6 py-5 text-xl leading-snug italic">
          “{tAbout("storyExcerpt")}”
        </blockquote>
      </PageHero>

      {/* 2. The Meaning Behind SEPHÉLIA */}
      <Section tone="soft" containerSize="narrow" className="text-center">
        <h2 className="text-espresso text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
          {tAbout("meaningHeading")}
        </h2>
        <p className="font-heading text-wine mt-8 text-3xl font-semibold tracking-[0.14em] uppercase sm:text-4xl">
          SEPHÉLIA
        </p>
        <p className="text-espresso mt-2 text-base font-medium tracking-wider">
          ሴፌሊያ
        </p>
        <div aria-hidden="true" className="bg-gold mx-auto my-6 h-px w-12" />
        <p className="text-espresso/85 text-base leading-relaxed">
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
              className="lift-card flex flex-col overflow-hidden"
            >
              <div className="bg-espresso/5 relative aspect-[16/10] w-full overflow-hidden">
                <SephImage
                  src={card.image}
                  alt={card.title}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="flex-1 p-7 text-center">
                <h2 className="text-espresso font-serif text-xl font-medium">
                  {card.title}
                </h2>
                <p className="text-espresso/80 mt-2 text-sm leading-relaxed">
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
            <div key={val.title} className="lift-card p-7">
              <p className="bg-royal-wine-tint text-wine font-heading flex h-12 w-12 items-center justify-center rounded-full text-xl font-semibold lining-nums">
                {idx + 1}
              </p>
              <h3 className="text-espresso mt-4 text-2xl">{val.title}</h3>
              <p className="text-espresso/80 mt-2 text-sm leading-relaxed">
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
        tone="dark"
        className="brand-pattern"
        containerSize="narrow"
      >
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/services"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            {tNav("services")}
          </Link>
          <Link
            href="/contact#consultation"
            className={buttonClasses({
              variant: "secondary",
              size: "lg",
              className:
                "border-ivory/60 text-ivory hover:bg-ivory hover:text-espresso",
            })}
          >
            {tHome("ctaBandButton")}
          </Link>
        </div>
      </Section>

      {/* 6. Our Team */}
      <Section heading={tAbout("teamHeading")} tone="soft">
        {teamMembers.length === 0 ? (
          <div className="border-espresso/20 bg-warm-ivory-card text-espresso/75 rounded-xl border border-dashed p-8 text-center text-sm">
            {tAbout("teamPlaceholder")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <article key={member.id} className="lift-card overflow-hidden">
                <div className="bg-espresso/5 relative aspect-[4/3] w-full">
                  {member.photo ? (
                    <SephImage
                      src={member.photo}
                      alt={member.name}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <PhotoFallback />
                  )}
                </div>
                <div className="p-6 text-center">
                  <h3 className="text-espresso font-serif text-xl font-medium">
                    {member.name}
                  </h3>
                  <p className="text-wine mt-1 text-xs font-semibold tracking-wider uppercase">
                    {member.role}
                  </p>
                  {member.bio && (
                    <p className="text-espresso/80 mt-3 text-sm leading-relaxed">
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

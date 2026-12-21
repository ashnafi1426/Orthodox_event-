import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildOrganizationJsonLd } from "@/modules/seo/jsonld";
import { getHomepageData } from "@/modules/content/home-data";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { IntroSection } from "@/components/sections/home/IntroSection";
import { ServicesSection } from "@/components/sections/home/ServicesSection";
import { FeaturedWeddingsSection } from "@/components/sections/home/FeaturedWeddingsSection";
import { ApproachSection } from "@/components/sections/home/ApproachSection";
import { InvitationsTeaserSection } from "@/components/sections/home/InvitationsTeaserSection";
import { PortfolioSection } from "@/components/sections/home/PortfolioSection";
import { TestimonialsSection } from "@/components/sections/home/TestimonialsSection";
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
  const [tSeo, data] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "seo" }),
    getHomepageData(resolvedLocale),
  ]);

  const homeSeoTitle =
    data.homeTranslation?.seoTitle &&
    !data.homeTranslation.seoTitle.includes("[PLACEHOLDER")
      ? data.homeTranslation.seoTitle
      : tSeo("defaultTitle");
  const homeSeoDesc =
    data.homeTranslation?.seoDescription &&
    !data.homeTranslation.seoDescription.includes("[PLACEHOLDER")
      ? data.homeTranslation.seoDescription
      : tSeo("defaultDescription");

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: "",
    title: homeSeoTitle,
    description: homeSeoDesc,
    ogImage: data.homeTranslation?.ogImage || undefined,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [tHome, tSeo, data] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "home" }),
    getTranslations({ locale: resolvedLocale, namespace: "seo" }),
    getHomepageData(resolvedLocale),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const jsonLd = buildOrganizationJsonLd({
    siteUrl,
    locale: resolvedLocale,
    description: data.seo.defaultDescription || tSeo("defaultDescription"),
    email: data.contact.email,
    phone: data.contact.phone,
    address: data.contact.address,
    sameAs: [
      data.social.instagram,
      data.social.facebook,
      data.social.tiktok,
    ].filter((v): v is string => Boolean(v)),
  });

  const approachSteps = [
    {
      number: "01",
      title: tHome("step1Title"),
      description: tHome("step1Desc"),
    },
    {
      number: "02",
      title: tHome("step2Title"),
      description: tHome("step2Desc"),
    },
    {
      number: "03",
      title: tHome("step3Title"),
      description: tHome("step3Desc"),
    },
    {
      number: "04",
      title: tHome("step4Title"),
      description: tHome("step4Desc"),
    },
    {
      number: "05",
      title: tHome("step5Title"),
      description: tHome("step5Desc"),
    },
    {
      number: "06",
      title: tHome("step6Title"),
      description: tHome("step6Desc"),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HeroSection
        eyebrow={tHome("eyebrow")}
        title={tHome("title")}
        subtitle={tHome("subtitle")}
        ctaServices={tHome("ctaServices")}
        ctaConsultation={tHome("ctaConsultation")}
        scrollDiscover={tHome("scrollDiscover")}
        mediaPlaceholder={tHome("heroMediaPlaceholder")}
        heroImageUrl={data.homeHeroImage || data.siteImages.homeHero}
      />

      <IntroSection
        eyebrow={tHome("introEyebrow")}
        heading={tHome("introHeading")}
        body={tHome("introBody")}
        linkLabel={tHome("introLink")}
        primaryPhotoPlaceholder={tHome("introPhotoPrimary")}
        secondaryPhotoPlaceholder={tHome("introPhotoSecondary")}
        primaryImageUrl={data.siteImages.homeIntroChurch}
        secondaryImageUrl={data.siteImages.homeIntroDetail}
      />

      <ServicesSection
        eyebrow={tHome("servicesEyebrow")}
        heading={tHome("servicesHeading")}
        fallbackDesc={tHome("servicesFallbackDesc")}
        categories={data.categories}
      />

      <FeaturedWeddingsSection
        eyebrow={tHome("weddingsEyebrow")}
        heading={tHome("weddingsHeading")}
        viewAllLabel={tHome("weddingsViewAll")}
        placeholderTitle={tHome("weddingPlaceholderTitle")}
        placeholderMeta={tHome("weddingPlaceholderMeta")}
        weddings={data.featuredWeddings}
        fallbackImages={[
          data.siteImages.weddingsTeklil,
          data.siteImages.homeIntroChurch,
          data.siteImages.weddingsMelse,
        ]}
      />

      <ApproachSection
        eyebrow={tHome("approachEyebrow")}
        heading={tHome("approachHeading")}
        steps={approachSteps}
      />

      <InvitationsTeaserSection
        eyebrow={tHome("invitationsEyebrow")}
        heading={tHome("invitationsHeading")}
        body={tHome("invitationsBody")}
        ctaLabel={tHome("invitationsCta")}
        placeholderLabel={tHome("invitationsPlaceholderLabel")}
        templates={data.templates}
      />

      <PortfolioSection
        eyebrow={tHome("portfolioEyebrow")}
        heading={tHome("portfolioHeading")}
        viewAllLabel={tHome("portfolioViewAll")}
        placeholderCategory={tHome("portfolioPlaceholderCategory")}
        placeholderTitle={tHome("portfolioPlaceholderTitle")}
        placeholderDesc={tHome("portfolioPlaceholderDesc")}
        projects={data.selectedProjects}
        fallbackPreviews={[
          {
            image: data.siteImages.weddingsTeklil,
            category: "Orthodox Weddings",
          },
          {
            image: data.siteImages.celebrationsHero,
            category: "Religious Celebrations",
          },
          {
            image: data.siteImages.aboutVision,
            category: "Family & Private Events",
          },
          {
            image: data.siteImages.weddingsReception,
            category: "Event Production",
          },
        ]}
      />

      <TestimonialsSection
        eyebrow={tHome("testimonialsEyebrow")}
        heading={tHome("testimonialsHeading")}
        testimonials={data.testimonials}
      />

      <CtaBandSection
        heading={tHome("ctaBandHeading")}
        body={tHome("ctaBandBody")}
        buttonLabel={tHome("ctaBandButton")}
      />
    </>
  );
}

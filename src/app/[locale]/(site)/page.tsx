import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { INQUIRY_EVENT_TYPES } from "@/modules/inquiries/event-types";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { getPublicSiteSettings } from "@/modules/content/site-settings";
import { buildOrganizationJsonLd } from "@/modules/seo/jsonld";
import { getHomepageData } from "@/modules/content/home-data";
import { CmsCopy } from "@/components/ui/CmsCopy";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { IntroSection } from "@/components/sections/home/IntroSection";
import { ServicesSection } from "@/components/sections/home/ServicesSection";
import { FaqSection } from "@/components/sections/home/FaqSection";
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
  const [tSeo, settings] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "seo" }),
    getPublicSiteSettings(resolvedLocale),
  ]);

  return buildCmsPageMetadata({
    key: "home",
    locale: resolvedLocale,
    pathname: "",
    title: settings.seoTitle || tSeo("defaultTitle"),
    description: settings.seoDescription || tSeo("defaultDescription"),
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

  const [tHome, tSeo, tCommon, tInv, tPortfolio, tRes, data, settings] =
    await Promise.all([
      getTranslations({ locale: resolvedLocale, namespace: "home" }),
      getTranslations({ locale: resolvedLocale, namespace: "seo" }),
      getTranslations({ locale: resolvedLocale, namespace: "common" }),
      getTranslations({ locale: resolvedLocale, namespace: "invitations" }),
      getTranslations({ locale: resolvedLocale, namespace: "portfolio" }),
      getTranslations({ locale: resolvedLocale, namespace: "resources" }),
      getHomepageData(resolvedLocale),
      getPublicSiteSettings(resolvedLocale),
    ]);

  const cmsPage = await getCmsPage("home", resolvedLocale);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const jsonLd = buildOrganizationJsonLd({
    siteUrl,
    locale: resolvedLocale,
    description: settings.seoDescription || tSeo("defaultDescription"),
    email: settings.email,
    phone: settings.phone,
    address: settings.address,
    sameAs: [settings.instagram, settings.facebook, settings.tiktok].filter(
      (v): v is string => Boolean(v)
    ),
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
        cardHeading={tHome("ctaBandHeading")}
        cardBody={tHome("ctaBandBody")}
        imageAlt={tHome("heroMediaPlaceholder")}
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
        viewServiceLabel={tHome("viewService")}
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
        sample={(key) => tInv(key)}
        eyebrow={tHome("invitationsEyebrow")}
        heading={tHome("invitationsHeading")}
        body={tHome("invitationsBody")}
        featuresLabel={tHome("invitationsFeatures")}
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
        sampleImageLabel={tCommon("sampleImage")}
        projects={data.selectedProjects.map((p) => ({
          ...p,
          categoryLabel: tPortfolio(`cat${p.category}`),
        }))}
        fallbackPreviews={[
          {
            image: data.siteImages.weddingsTeklil,
            category: tHome("sampleCard1Category"),
            title: tHome("sampleCard1Title"),
            description: tHome("sampleCard1Desc"),
          },
          {
            image: data.siteImages.celebrationsHero,
            category: tHome("sampleCard2Category"),
            title: tHome("sampleCard2Title"),
            description: tHome("sampleCard2Desc"),
          },
          {
            image: data.siteImages.aboutVision,
            category: tHome("sampleCard3Category"),
            title: tHome("sampleCard3Title"),
            description: tHome("sampleCard3Desc"),
          },
          {
            image: data.siteImages.weddingsReception,
            category: tHome("sampleCard4Category"),
            title: tHome("sampleCard4Title"),
            description: tHome("sampleCard4Desc"),
          },
        ]}
      />

      <CmsCopy html={cmsPage?.html} />

      <TestimonialsSection
        eyebrow={tHome("testimonialsEyebrow")}
        heading={tHome("testimonialsHeading")}
        testimonials={data.testimonials.map((item) => {
          const known = INQUIRY_EVENT_TYPES.find(
            (type) => type.value === item.eventType
          );
          return known
            ? { ...item, eventType: tPortfolio(known.labelKey) }
            : item;
        })}
      />

      <FaqSection
        eyebrow={tRes("kindFAQ")}
        heading={tRes("faqHeading")}
        items={([1, 2, 3, 4] as const).map((n) => ({
          id: `faq-${n}`,
          question: tRes(`faq${n}Q`),
          answer: tRes(`faq${n}A`),
        }))}
      />

      <CtaBandSection
        heading={tHome("ctaBandHeading")}
        body={tHome("ctaBandBody")}
        buttonLabel={tHome("ctaBandButton")}
      />
    </>
  );
}

export interface SiteImagesConfig {
  homeHero: string;
  homeIntroChurch: string;
  homeIntroDetail: string;
  aboutHero: string;
  aboutHeritage: string;
  aboutVision: string;
  aboutMission: string;
  weddingsHero: string;
  weddingsTeklil: string;
  weddingsReception: string;
  weddingsMelse: string;
  celebrationsHero: string;
  contactOffice: string;
}

export const DEFAULT_SITE_IMAGES: SiteImagesConfig = {
  homeHero: "/images/home-hero.jpg",
  homeIntroChurch: "/images/home-intro-church.jpg",
  homeIntroDetail: "/images/home-intro-detail.jpg",
  aboutHero: "/images/home-intro-church.jpg",
  aboutHeritage: "/images/service-religious-celebrations.jpg",
  aboutVision: "/images/service-family-events.jpg",
  aboutMission: "/images/service-event-production.jpg",
  weddingsHero: "/images/home-hero.jpg",
  weddingsTeklil: "/images/wedding-featured-1.jpg",
  weddingsReception: "/images/service-event-production.jpg",
  weddingsMelse: "/images/service-family-events.jpg",
  celebrationsHero: "/images/service-religious-celebrations.jpg",
  contactOffice: "/images/home-intro-church.jpg",
};

export const SITE_IMAGE_FIELDS: Array<{
  key: keyof SiteImagesConfig;
  label: string;
  hint: string;
}> = [
  {
    key: "homeHero",
    label: "Homepage Hero Photo",
    hint: "Main right-column photograph on the homepage hero.",
  },
  {
    key: "homeIntroChurch",
    label: "Homepage Intro — Primary Photo",
    hint: "Tall church / celebration photograph in the homepage intro.",
  },
  {
    key: "homeIntroDetail",
    label: "Homepage Intro — Detail Photo",
    hint: "Secondary ceremonial detail photograph in the homepage intro.",
  },
  {
    key: "aboutHero",
    label: "About Us — Hero Photo",
    hint: "Featured photograph in the About Us Dark Espresso hero.",
  },
  {
    key: "aboutHeritage",
    label: "About Us — Heritage Card Photo",
    hint: "Photo for the Heritage & Inspiration card on About Us.",
  },
  {
    key: "aboutVision",
    label: "About Us — Vision Card Photo",
    hint: "Photo for the Vision card on About Us.",
  },
  {
    key: "aboutMission",
    label: "About Us — Mission Card Photo",
    hint: "Photo for the Mission card on About Us.",
  },
  {
    key: "weddingsHero",
    label: "Weddings — Hero Photo",
    hint: "Main photograph in the Weddings page hero.",
  },
  {
    key: "weddingsTeklil",
    label: "Weddings — Church Crowning (Teklil) Card",
    hint: "Card photo for Church Crowning (Teklil).",
  },
  {
    key: "weddingsReception",
    label: "Weddings — Reception Card",
    hint: "Card photo for Reception & Event-Day Management.",
  },
  {
    key: "weddingsMelse",
    label: "Weddings — Melse & Family Card",
    hint: "Card photo for Melse & Traditional Celebration.",
  },
  {
    key: "celebrationsHero",
    label: "Orthodox Celebrations — Hero Photo",
    hint: "Main photograph in the Orthodox Celebrations hero.",
  },
  {
    key: "contactOffice",
    label: "Contact Us — Office / Heritage Photo",
    hint: "Architectural photograph in the Reach Our Office column.",
  },
];

export function mergeSiteImages(
  raw: Record<string, unknown> | null | undefined
): SiteImagesConfig {
  const result: SiteImagesConfig = { ...DEFAULT_SITE_IMAGES };
  if (!raw) return result;
  for (const key of Object.keys(DEFAULT_SITE_IMAGES) as Array<
    keyof SiteImagesConfig
  >) {
    const val = raw[key];
    if (typeof val === "string" && val.trim().length > 0) {
      result[key] = val.trim();
    }
  }
  return result;
}

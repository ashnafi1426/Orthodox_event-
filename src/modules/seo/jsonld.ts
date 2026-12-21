export interface OrganizationJsonLdInput {
  siteUrl: string;
  locale: string;
  description: string;
  email?: string;
  phone?: string;
  address?: string;
  sameAs?: string[];
}

function isPlaceholder(val?: string): boolean {
  return !val || val.includes("[PLACEHOLDER");
}

/**
 * Builds Organization / LocalBusiness JSON-LD without emitting placeholder contact values.
 */
export function buildOrganizationJsonLd(input: OrganizationJsonLdInput) {
  const sameAs = (input.sameAs ?? []).filter(
    (u) => u.startsWith("http://") || u.startsWith("https://")
  );

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    name: "SEPHÉLIA Orthodox Events",
    url: `${input.siteUrl}/${input.locale}`,
    description: input.description,
    ...(!isPlaceholder(input.email) ? { email: input.email } : {}),
    ...(!isPlaceholder(input.phone) ? { telephone: input.phone } : {}),
    ...(!isPlaceholder(input.address)
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: input.address,
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export interface BreadcrumbJsonLdItem {
  name: string;
  url: string;
}

export function buildBreadcrumbListJsonLd(items: BreadcrumbJsonLdItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqPageJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildImageGalleryJsonLd(input: {
  name: string;
  url: string;
  location?: string | null;
  images: Array<{ url: string; caption?: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: input.name,
    url: input.url,
    ...(input.location
      ? {
          contentLocation: {
            "@type": "Place",
            name: input.location,
          },
        }
      : {}),
    image: input.images.map((img) => ({
      "@type": "ImageObject",
      contentUrl: img.url,
      ...(img.caption ? { caption: img.caption } : {}),
    })),
  };
}

export function buildArticleJsonLd(input: {
  headline: string;
  description?: string | null;
  url: string;
  datePublished?: string | null;
  dateModified?: string | null;
  image?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    ...(input.description ? { description: input.description } : {}),
    mainEntityOfPage: input.url,
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.image ? { image: [input.image] } : {}),
    publisher: {
      "@type": "Organization",
      name: "SEPHÉLIA Orthodox Events",
    },
  };
}

export function buildServiceJsonLd(input: {
  name: string;
  description?: string | null;
  category: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    serviceType: input.category,
    url: input.url,
    provider: {
      "@type": "Organization",
      name: "SEPHÉLIA Orthodox Events",
    },
  };
}

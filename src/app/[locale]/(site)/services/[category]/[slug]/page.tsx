import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";
import {
  getPublishedServiceParams,
  getServiceBySlug,
} from "@/modules/services/public-services";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import {
  buildBreadcrumbListJsonLd,
  buildFaqPageJsonLd,
  buildServiceJsonLd,
} from "@/modules/seo/jsonld";
import { Accordion } from "@/components/ui/Accordion";
import { buttonClasses } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";

export const revalidate = 3600;

export async function generateStaticParams() {
  const serviceParams = await getPublishedServiceParams();
  return routing.locales.flatMap((locale) =>
    serviceParams.map((item) => ({
      locale,
      category: item.category,
      slug: item.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, category, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const service = await getServiceBySlug(category, slug, resolvedLocale);
  if (!service) {
    return {};
  }

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: `/services/${category}/${slug}`,
    title: `${service.title} | SEPHÉLIA Orthodox Events`,
    description: service.summary,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const service = await getServiceBySlug(category, slug, resolvedLocale);
  if (!service) {
    notFound();
  }

  const [tNav, tServices] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "services" }),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("services"), url: `${siteUrl}/${resolvedLocale}/services` },
    {
      name: service.categoryTitle,
      url: `${siteUrl}/${resolvedLocale}/services#${service.categorySlug}`,
    },
    {
      name: service.title,
      url: `${siteUrl}/${resolvedLocale}/services/${service.categorySlug}/${service.slug}`,
    },
  ]);

  const faqJsonLd =
    service.faqs.length > 0 ? buildFaqPageJsonLd(service.faqs) : null;

  const cleanDescription = sanitizeRichTextHtml(service.descriptionHtml);
  const allPhotos = [
    ...(service.heroImage ? [service.heroImage] : []),
    ...service.photos,
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildServiceJsonLd({
              name: service.title,
              description: service.summary,
              category: service.categoryTitle,
              url: `${siteUrl}/${resolvedLocale}/services/${service.categorySlug}/${service.slug}`,
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <Section
        eyebrow={service.categoryTitle}
        heading={service.title}
        headingAs="h1"
        intro={service.summary}
        tone="ivory"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {cleanDescription && (
              <div
                className="prose prose-base text-dark-espresso-muted max-w-none"
                dangerouslySetInnerHTML={{ __html: cleanDescription }}
              />
            )}

            {service.inclusions.length > 0 && (
              <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6">
                <h2 className="text-royal-wine text-2xl font-medium">
                  {tServices("inclusionsHeading")}
                </h2>
                <ul className="text-dark-espresso mt-4 space-y-2 text-sm">
                  {service.inclusions.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {service.processSteps.length > 0 && (
              <div>
                <h2 className="text-dark-espresso mb-4 text-2xl font-medium">
                  {tServices("processHeading")}
                </h2>
                <ol className="space-y-4">
                  {service.processSteps.map((step, idx) => (
                    <li
                      key={`${step.title}-${idx}`}
                      className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-5"
                    >
                      <p className="text-royal-wine font-mono text-xs">
                        0{idx + 1}
                      </p>
                      <h3 className="text-dark-espresso mt-1 text-lg font-medium">
                        {step.title}
                      </h3>
                      <p className="text-dark-espresso-muted mt-1 text-sm">
                        {step.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-5">
            {allPhotos.length > 0 ? (
              <div className="space-y-4">
                {allPhotos.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className="border-warm-ivory-border bg-warm-ivory-muted relative aspect-[4/3] overflow-hidden rounded-sm border"
                  >
                    <SephImage
                      src={src}
                      alt={`${service.title} ${idx + 1}`}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-warm-ivory-border bg-dark-espresso flex aspect-[4/3] items-end rounded-sm border p-6">
                <p className="text-warm-ivory-muted text-xs">
                  [PLACEHOLDER – {service.title} photographs]
                </p>
              </div>
            )}

            <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6">
              <Link
                href={`/contact?service=${service.slug}#consultation`}
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  fullWidth: true,
                })}
              >
                {service.inquiryLabel || tServices("inquireButton")}
              </Link>
            </div>
          </aside>
        </div>
      </Section>

      {service.faqs.length > 0 && (
        <Section
          heading={tServices("faqsHeading")}
          tone="soft"
          containerSize="narrow"
        >
          <Accordion
            items={service.faqs.map((faq, idx) => ({
              id: `faq-${idx}`,
              question: faq.question,
              answer: faq.answer,
            }))}
          />
        </Section>
      )}
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getPublicResourceBySlug } from "@/modules/content/public-resources";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import {
  buildArticleJsonLd,
  buildBreadcrumbListJsonLd,
  buildFaqPageJsonLd,
} from "@/modules/seo/jsonld";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { ResourceActionsBar } from "@/components/sections/ResourceActionsBar";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const resource = await getPublicResourceBySlug(slug, resolvedLocale);
  if (!resource) notFound();

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: `/resources/${slug}`,
    title: `${resource.seoTitle} | SEPHÉLIA Orthodox Events`,
    description: resource.seoDescription,
  });
}

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const resource = await getPublicResourceBySlug(slug, resolvedLocale);
  if (!resource) notFound();

  const [tNav, tRes] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "resources" }),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("resources"), url: `${siteUrl}/${resolvedLocale}/resources` },
    {
      name: resource.title,
      url: `${siteUrl}/${resolvedLocale}/resources/${resource.slug}`,
    },
  ]);

  const faqJsonLd =
    resource.kind === "FAQ" && resource.faqs.length > 0
      ? buildFaqPageJsonLd(resource.faqs)
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildArticleJsonLd({
              headline: resource.title,
              description: resource.excerpt,
              url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/${resolvedLocale}/resources/${resource.slug}`,
              datePublished: resource.publishedAt,
              image: resource.coverImage,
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
        eyebrow={`${tRes(`kind${resource.kind}`)} · ${tRes("readingTime", {
          minutes: resource.readingTimeMinutes,
        })}`}
        heading={resource.title}
        headingAs="h1"
        intro={resource.excerpt}
        tone="ivory"
      >
        <div className="mb-8">
          <ResourceActionsBar
            title={resource.title}
            isChecklist={resource.kind === "CHECKLIST"}
            printLabel={tRes("printChecklist")}
            shareWhatsAppLabel={tRes("shareWhatsApp")}
            copyLinkLabel={tRes("copyLink")}
            copiedLabel={tRes("linkCopied")}
          />
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <article className="space-y-8 lg:col-span-8">
            {resource.kind === "FAQ" && resource.faqs.length > 0 ? (
              <Accordion
                items={resource.faqs.map((faq, idx) => ({
                  id: `faq-${idx}`,
                  question: faq.question,
                  answer: faq.answer,
                }))}
              />
            ) : (
              <div
                className="prose prose-base text-dark-espresso-muted max-w-none"
                dangerouslySetInnerHTML={{ __html: resource.html }}
              />
            )}

            <div className="border-antique-gold/50 bg-warm-ivory-soft rounded-sm border p-8">
              <h2 className="text-dark-espresso text-2xl font-medium">
                {tRes("ctaHeading")}
              </h2>
              <div className="mt-4">
                <Link
                  href="/contact#consultation"
                  className={buttonClasses({ variant: "primary" })}
                >
                  {tRes("ctaButton")}
                </Link>
              </div>
            </div>
          </article>

          <aside className="space-y-6 lg:col-span-4">
            {resource.headings.length > 0 && resource.kind !== "FAQ" && (
              <nav
                aria-label={tRes("tocHeading")}
                className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6"
              >
                <h2 className="text-royal-wine mb-3 text-sm font-semibold tracking-[0.14em] uppercase">
                  {tRes("tocHeading")}
                </h2>
                <ul className="space-y-2 text-sm">
                  {resource.headings.map((h) => (
                    <li
                      key={h.id}
                      className={h.level === 3 ? "pl-4" : undefined}
                    >
                      <a
                        href={`#${h.id}`}
                        className="text-dark-espresso-muted hover:text-royal-wine"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {resource.related.length > 0 && (
              <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6">
                <h2 className="text-royal-wine mb-4 text-sm font-semibold tracking-[0.14em] uppercase">
                  {tRes("relatedHeading")}
                </h2>
                <ul className="space-y-3">
                  {resource.related.map((rel) => (
                    <li key={rel.id}>
                      <Link
                        href={`/resources/${rel.slug}`}
                        className="hover:bg-warm-ivory-muted block rounded-sm p-2"
                      >
                        <Badge variant="neutral" className="mb-1">
                          {tRes(`kind${rel.kind}`)}
                        </Badge>
                        <p className="text-dark-espresso text-sm font-medium">
                          {rel.title}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </Section>
    </>
  );
}

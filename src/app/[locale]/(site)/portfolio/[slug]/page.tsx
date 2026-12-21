import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";
import {
  getPublicPortfolioBySlug,
  getPublicPortfolioSlugs,
} from "@/modules/portfolio/public-portfolio";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import {
  buildBreadcrumbListJsonLd,
  buildImageGalleryJsonLd,
} from "@/modules/seo/jsonld";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Lightbox } from "@/components/ui/Lightbox";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getPublicPortfolioSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const project = await getPublicPortfolioBySlug(slug, resolvedLocale);
  if (!project) {
    notFound();
  }

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: `/portfolio/${slug}`,
    title: `${project.title} | SEPHÉLIA Orthodox Events`,
    description: project.concept || undefined,
  });
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const project = await getPublicPortfolioBySlug(slug, resolvedLocale);
  if (!project) {
    notFound();
  }

  const [tCommon, tNav, tPortfolio] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "common" }),
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "portfolio" }),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("portfolio"), url: `${siteUrl}/${resolvedLocale}/portfolio` },
    {
      name: project.title,
      url: `${siteUrl}/${resolvedLocale}/portfolio/${project.slug}`,
    },
  ]);

  const galleryJsonLd = buildImageGalleryJsonLd({
    name: project.title,
    url: `${siteUrl}/${resolvedLocale}/portfolio/${project.slug}`,
    location: project.location,
    images: project.gallery
      .filter((g) => g.type === "IMAGE")
      .map((g) => ({ url: g.src, caption: g.caption })),
  });

  const cleanDescription = sanitizeRichTextHtml(project.descriptionHtml);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(galleryJsonLd) }}
      />

      <Section
        eyebrow={tPortfolio(`cat${project.category}`)}
        heading={project.title}
        headingAs="h1"
        intro={[project.location, project.eventDate]
          .filter(Boolean)
          .join(" · ")}
        tone="ivory"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {cleanDescription && (
              <div
                className="prose prose-base text-dark-espresso-muted max-w-none"
                dangerouslySetInnerHTML={{ __html: cleanDescription }}
              />
            )}

            {project.concept && (
              <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6">
                <h2 className="text-royal-wine text-xl font-medium">
                  {tPortfolio("conceptHeading")}
                </h2>
                <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                  {project.concept}
                </p>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            {project.servicesProvided.length > 0 && (
              <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6">
                <h2 className="text-dark-espresso text-lg font-medium">
                  {tPortfolio("servicesProvidedHeading")}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.servicesProvided.map((svc) => (
                    <Link key={svc} href="/services">
                      <Badge variant="neutral">{svc}</Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6">
              <Link
                href={`/contact?project=${project.slug}#consultation`}
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  fullWidth: true,
                })}
              >
                {tPortfolio("inquireCta")}
              </Link>
            </div>
          </aside>
        </div>

        {project.gallery.length > 0 && (
          <div className="mt-14 space-y-6">
            <h2 className="text-dark-espresso text-2xl font-medium">
              {tPortfolio("galleryHeading")}
            </h2>
            <Lightbox
              images={project.gallery}
              previousLabel={tCommon("previous")}
              nextLabel={tCommon("next")}
              closeLabel={tCommon("close")}
            />
          </div>
        )}

        {(project.previous || project.next) && (
          <nav
            aria-label="Adjacent projects"
            className="border-warm-ivory-border mt-16 flex flex-wrap items-center justify-between gap-4 border-t pt-8"
          >
            {project.previous ? (
              <Link
                href={`/portfolio/${project.previous.slug}`}
                className="text-dark-espresso hover:text-royal-wine inline-flex min-h-11 items-center gap-2 text-sm font-medium"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>
                  {tPortfolio("previousProject")}: {project.previous.title}
                </span>
              </Link>
            ) : (
              <span />
            )}

            {project.next && (
              <Link
                href={`/portfolio/${project.next.slug}`}
                className="text-dark-espresso hover:text-royal-wine inline-flex min-h-11 items-center gap-2 text-sm font-medium"
              >
                <span>
                  {tPortfolio("nextProject")}: {project.next.title}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </nav>
        )}
      </Section>

      {project.related.length > 0 && (
        <Section heading={tPortfolio("relatedHeading")} tone="soft">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {project.related.map((rel) => (
              <Link
                key={rel.id}
                href={`/portfolio/${rel.slug}`}
                className="group border-warm-ivory-border bg-warm-ivory overflow-hidden rounded-sm border"
              >
                <div className="bg-warm-ivory-muted relative aspect-[4/3]">
                  {rel.imageUrl && (
                    <SephImage
                      src={rel.imageUrl}
                      alt={rel.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-dark-espresso group-hover:text-royal-wine text-lg font-medium">
                    {rel.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

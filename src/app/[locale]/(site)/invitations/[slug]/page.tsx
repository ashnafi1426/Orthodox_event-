import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Check } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getPublicInvitationTemplateBySlug } from "@/modules/invitations/public";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { InvitationOrderForm } from "@/components/forms/InvitationOrderForm";
import { InvitationTemplatePreviewSwitcher } from "@/components/invitations/InvitationTemplatePreviewSwitcher";
import { PageHero } from "@/components/sections/PageHero";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const tpl = await getPublicInvitationTemplateBySlug(slug, resolvedLocale);
  if (!tpl) {
    return buildLocalizedMetadata({
      locale: resolvedLocale,
      pathname: `/invitations/${slug}`,
      title: "Not Found | SEPHÉLIA Orthodox Events",
      description: "",
      noIndex: true,
    });
  }

  const baseMeta = buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: `/invitations/${tpl.slug}`,
    title: `${tpl.title} | SEPHÉLIA Digital Invitations`,
    description: tpl.description ?? tpl.categoryTitle,
  });

  return {
    ...baseMeta,
    ...(tpl.previewImage
      ? {
          openGraph: {
            ...baseMeta.openGraph,
            images: [{ url: tpl.previewImage, alt: tpl.title }],
          },
        }
      : {}),
  };
}

export default async function InvitationTemplateDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const tpl = await getPublicInvitationTemplateBySlug(slug, resolvedLocale);
  if (!tpl) {
    notFound();
  }

  const tNav = await getTranslations({
    locale: resolvedLocale,
    namespace: "nav",
  });
  const tInv = await getTranslations({
    locale: resolvedLocale,
    namespace: "invitations",
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sephelia.com";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tInv("title"), url: `${siteUrl}/${resolvedLocale}/invitations` },
    {
      name: tpl.title,
      url: `${siteUrl}/${resolvedLocale}/invitations/${tpl.slug}`,
    },
  ]);

  const features = [
    tInv("featureMultilingual"),
    tInv("featureMobile"),
    tInv("featureRsvp"),
    tInv("featureChurch"),
    tInv("featurePhotos"),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageHero
        compact
        eyebrow={tpl.categoryTitle}
        title={tpl.title}
        intro={tpl.description ?? undefined}
      />

      <Section tone="soft">
        <Container className="px-0">
          <div className="mb-8 flex flex-wrap items-center justify-end gap-4">
            <Link
              href="/invitations"
              className="text-royal-wine inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{tInv("backToCatalog")}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Live Template Preview */}
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-dark-espresso text-xl font-medium">
                {tInv("livePreviewHeading")}
              </h2>

              <InvitationTemplatePreviewSwitcher
                initialLocale={resolvedLocale}
                supportedLocales={tpl.supportedLocales}
                categorySlug={tpl.categorySlug}
                layoutConfig={tpl.layoutConfig}
                previewLanguageLabel={tInv("previewLanguageLabel")}
              />
            </div>

            {/* Features & Order Form */}
            <div className="space-y-8 lg:col-span-5">
              <div className="float-card p-6">
                <h2 className="text-dark-espresso text-lg font-medium">
                  {tInv("featuresHeading")}
                </h2>
                <ul className="text-dark-espresso-muted mt-4 space-y-2.5 text-sm">
                  {features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className="text-royal-wine mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                {tpl.styleTags.length > 0 && (
                  <div className="border-warm-ivory-border mt-4 flex flex-wrap gap-1.5 border-t pt-4">
                    {tpl.styleTags.map((tag) => (
                      <Badge key={tag} variant="neutral">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-royal-wine mb-2 text-2xl font-medium">
                  {tInv("requestHeading")}
                </h2>
                <p className="text-dark-espresso-muted mb-5 text-sm">
                  {tInv("requestIntro")}
                </p>
                <InvitationOrderForm
                  templateId={tpl.id}
                  supportedLocales={tpl.supportedLocales}
                  locale={resolvedLocale}
                  turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
                />
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}

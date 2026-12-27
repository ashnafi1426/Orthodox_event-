import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { getSiteImages } from "@/modules/content/site-images";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { realTextOrEmpty } from "@/modules/content/placeholder";
import {
  buildCmsPageMetadata,
  getCmsPage,
} from "@/modules/content/public-pages";
import { getPublicSiteSettings } from "@/modules/content/site-settings";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { TrackedAnchor } from "@/components/layout/TrackedLink";
import { PageHero } from "@/components/sections/PageHero";
import { CmsCopy } from "@/components/ui/CmsCopy";
import { Container } from "@/components/ui/Container";
import { SephImage } from "@/components/ui/SephImage";
import { ContactInquiryForm } from "@/components/forms/ContactInquiryForm";

/** Name of the service or project the visitor came from (never raw URL text). */
async function getSubjectTitle(
  sp: { service?: string; project?: string },
  locale: AppLocale
): Promise<string> {
  const translations = sp.service
    ? (
        await db.service.findFirst({
          where: { slug: sp.service, status: "PUBLISHED", deletedAt: null },
          select: { translations: { select: { locale: true, title: true } } },
        })
      )?.translations
    : sp.project
      ? (
          await db.portfolioProject.findFirst({
            where: {
              slug: sp.project,
              status: "PUBLISHED",
              clientPermissionGranted: true,
              deletedAt: null,
            },
            select: { translations: { select: { locale: true, title: true } } },
          })
        )?.translations
      : undefined;

  const match =
    translations?.find((t) => t.locale === locale) ??
    translations?.find((t) => t.locale === "en");
  return realTextOrEmpty(match?.title);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "contact",
  });

  return buildCmsPageMetadata({
    key: "contact",
    locale: resolvedLocale,
    pathname: "/contact",
    title: `${t("title")} | SEPHÉLIA Orthodox Events`,
    description: t("intro"),
  });
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string; project?: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const sp = await searchParams;

  const [
    tCommon,
    tNav,
    tContact,
    settings,
    siteImages,
    cmsPage,
    prefilledSubject,
  ] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "common" }),
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "contact" }),
    getPublicSiteSettings(resolvedLocale),
    getSiteImages(),
    getCmsPage("contact", resolvedLocale),
    getSubjectTitle(sp, resolvedLocale),
  ]);

  const { address, phone, email, whatsapp } = settings;
  const cleanWa = whatsapp.replace(/[^\d]/g, "");
  const hasDirectContact = Boolean(address || phone || email || cleanWa);
  const socialLinks = [
    { label: "Instagram", href: settings.instagram },
    { label: "Facebook", href: settings.facebook },
    { label: "TikTok", href: settings.tiktok },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("contact"), url: `${siteUrl}/${resolvedLocale}/contact` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageHero
        compact
        eyebrow={tContact("eyebrow")}
        title={tContact("title")}
        intro={tContact("intro")}
        imageSrc={cmsPage?.heroImage || siteImages.contactOffice}
      />

      <section id="consultation" className="bg-warm-ivory-soft py-14 md:py-20">
        <Container>
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* Left Column: Reach Our Office & Direct Contact */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="space-y-6">
                <h2 className="text-espresso text-2xl sm:text-3xl">
                  {tContact("detailsHeading")}
                </h2>

                {!hasDirectContact && (
                  <p className="text-dark-espresso-muted text-sm leading-relaxed">
                    {tContact("useForm")}
                  </p>
                )}

                {address && (
                  <div className="space-y-1 text-sm">
                    <p className="text-dark-espresso flex items-center gap-2 font-semibold">
                      <MapPin
                        className="text-royal-wine h-4 w-4"
                        aria-hidden="true"
                      />
                      <span>{tContact("addressLabel")}</span>
                    </p>
                    <p className="text-dark-espresso-muted">{address}</p>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-royal-wine inline-flex min-h-11 items-center text-xs font-medium hover:underline"
                    >
                      {tContact("mapLink")}
                    </a>
                  </div>
                )}

                {phone && (
                  <div className="space-y-1 text-sm">
                    <p className="text-dark-espresso flex items-center gap-2 font-semibold">
                      <Phone
                        className="text-royal-wine h-4 w-4"
                        aria-hidden="true"
                      />
                      <span>{tContact("callLabel")}</span>
                    </p>
                    <a
                      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                      className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-11 items-center"
                    >
                      {phone}
                    </a>
                  </div>
                )}

                {email && (
                  <div className="space-y-1 text-sm">
                    <p className="text-dark-espresso flex items-center gap-2 font-semibold">
                      <Mail
                        className="text-royal-wine h-4 w-4"
                        aria-hidden="true"
                      />
                      <span>{tContact("emailLabel")}</span>
                    </p>
                    <a
                      href={`mailto:${email}`}
                      className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-11 items-center"
                    >
                      {email}
                    </a>
                  </div>
                )}

                {cleanWa && (
                  <TrackedAnchor
                    event="whatsapp_click"
                    placement="contact_page"
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{tCommon("whatsappLabel")}</span>
                  </TrackedAnchor>
                )}

                {socialLinks.length > 0 && (
                  <div className="border-warm-ivory-border text-dark-espresso-muted border-t pt-4 text-sm">
                    <p className="text-dark-espresso text-xs font-semibold tracking-wider uppercase">
                      {tContact("socialLabel")}
                    </p>
                    <ul className="flex flex-wrap gap-x-5">
                      {socialLinks.map((social) => (
                        <li key={social.label}>
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-royal-wine inline-flex min-h-11 items-center underline underline-offset-4"
                          >
                            {social.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-warm-ivory-muted relative hidden w-full overflow-hidden rounded-2xl shadow-xl sm:block sm:aspect-[21/9] lg:aspect-[16/10]">
                  <SephImage
                    src={siteImages.contactOffice}
                    alt={tContact("photoAlt")}
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 1024px) 100vw, 460px"
                  />
                </div>
              </div>
            </aside>

            {/* Right Column: Elevated Consultation Card */}
            <div className="float-card p-6 sm:p-10 lg:col-span-7">
              <h2 className="text-dark-espresso mb-6 font-serif text-2xl font-medium sm:text-3xl">
                {tCommon("requestConsultation")}
              </h2>
              <ContactInquiryForm
                turnstileSiteKey={
                  process.env.TURNSTILE_SITE_KEY || "1x00000000000000000000AA"
                }
                whatsappNumber={whatsapp}
                budgetRanges={settings.budgetRanges}
                prefilledSubject={prefilledSubject}
              />
            </div>
          </div>
        </Container>
      </section>

      <CmsCopy html={cmsPage?.html} />
    </>
  );
}

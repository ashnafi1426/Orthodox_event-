import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { CACHE_TAGS } from "@/lib/cache-tags";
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

const getCachedServiceSubject = unstable_cache(
  async (slug: string) =>
    (
      await db.service.findFirst({
        where: { slug, status: "PUBLISHED", deletedAt: null },
        select: { translations: { select: { locale: true, title: true } } },
      })
    )?.translations ?? null,
  ["public-contact-service-subject"],
  { revalidate: 300, tags: [CACHE_TAGS.services] }
);

const getCachedProjectSubject = unstable_cache(
  async (slug: string) =>
    (
      await db.portfolioProject.findFirst({
        where: {
          slug,
          status: "PUBLISHED",
          clientPermissionGranted: true,
          deletedAt: null,
        },
        select: { translations: { select: { locale: true, title: true } } },
      })
    )?.translations ?? null,
  ["public-contact-project-subject"],
  { revalidate: 300, tags: [CACHE_TAGS.portfolio] }
);

/** Name of the service or project the visitor came from (never raw URL text). */
async function getSubjectTitle(
  sp: { service?: string; project?: string },
  locale: AppLocale
): Promise<string> {
  const translations = sp.service
    ? await getCachedServiceSubject(sp.service).catch(() => null)
    : sp.project
      ? await getCachedProjectSubject(sp.project).catch(() => null)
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

      <section id="consultation" className="bg-warm-ivory-soft py-10 md:py-16">
        <Container>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Reach Our Office & Direct Contact */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="float-card border-warm-ivory-border space-y-5 border p-6 sm:p-8">
                <div className="border-warm-ivory-border border-b pb-4">
                  <p className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
                    {tContact("eyebrow")}
                  </p>
                  <h2 className="text-dark-espresso mt-1 font-serif text-2xl font-medium sm:text-3xl">
                    {tContact("detailsHeading")}
                  </h2>
                </div>

                {!hasDirectContact && (
                  <p className="text-dark-espresso-muted text-sm leading-relaxed">
                    {tContact("useForm")}
                  </p>
                )}

                {address && (
                  <div className="flex items-start gap-3.5 text-sm">
                    <span className="bg-royal-wine/10 text-royal-wine flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-dark-espresso font-semibold">
                        {tContact("addressLabel")}
                      </p>
                      <p className="text-dark-espresso-muted">{address}</p>
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-royal-wine inline-flex min-h-9 items-center text-xs font-semibold hover:underline"
                      >
                        {tContact("mapLink")}
                      </a>
                    </div>
                  </div>
                )}

                {phone && (
                  <div className="flex items-start gap-3.5 text-sm">
                    <span className="bg-royal-wine/10 text-royal-wine flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-dark-espresso font-semibold">
                        {tContact("callLabel")}
                      </p>
                      <a
                        href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                        className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-9 items-center"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>
                )}

                {email && (
                  <div className="flex items-start gap-3.5 text-sm">
                    <span className="bg-royal-wine/10 text-royal-wine flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-dark-espresso font-semibold">
                        {tContact("emailLabel")}
                      </p>
                      <a
                        href={`mailto:${email}`}
                        className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-9 items-center break-all"
                      >
                        {email}
                      </a>
                    </div>
                  </div>
                )}

                {cleanWa && (
                  <TrackedAnchor
                    event="whatsapp_click"
                    placement="contact_page"
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors"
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
                    <ul className="mt-1 flex flex-wrap gap-x-5">
                      {socialLinks.map((social) => (
                        <li key={social.label}>
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-royal-wine inline-flex min-h-10 items-center underline underline-offset-4"
                          >
                            {social.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="bg-warm-ivory-muted relative hidden w-full overflow-hidden rounded-2xl shadow-lg sm:block sm:aspect-[21/9] lg:aspect-[16/10]">
                <SephImage
                  src={siteImages.contactOffice}
                  alt={tContact("photoAlt")}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 100vw, 460px"
                />
              </div>
            </aside>

            {/* Right Column: Elevated Consultation Card */}
            <div className="float-card border-warm-ivory-border border p-6 sm:p-10 lg:col-span-7">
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

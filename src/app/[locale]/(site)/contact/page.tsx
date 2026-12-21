import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { getSiteImages } from "@/modules/content/site-images";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { Container } from "@/components/ui/Container";
import { SephImage } from "@/components/ui/SephImage";
import { ContactInquiryForm } from "@/components/forms/ContactInquiryForm";

function isRealValue(val?: string): val is string {
  return Boolean(val && val.trim().length > 0 && !val.includes("[PLACEHOLDER"));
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

  return buildLocalizedMetadata({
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
  const prefilled = sp.service || sp.project || "";

  const [tCommon, tNav, tContact, settingsRows, siteImages] = await Promise.all(
    [
      getTranslations({ locale: resolvedLocale, namespace: "common" }),
      getTranslations({ locale: resolvedLocale, namespace: "nav" }),
      getTranslations({ locale: resolvedLocale, namespace: "contact" }),
      db.siteSetting.findMany({
        where: { key: { in: ["contact", "social"] } },
      }),
      getSiteImages(),
    ]
  );

  const byKey = new Map(
    settingsRows.map((s) => [s.key, (s.value as Record<string, string>) ?? {}])
  );
  const contact = byKey.get("contact") ?? {};
  const social = byKey.get("social") ?? {};
  const whatsapp =
    contact.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const cleanWa = whatsapp.replace(/[^\d]/g, "");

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

      <section
        id="consultation"
        className="bg-warm-ivory pt-10 pb-16 md:pt-12 md:pb-24"
      >
        <Container>
          <header className="mx-auto max-w-2xl text-center">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {tContact("eyebrow")}
            </p>
            <h1 className="text-dark-espresso mt-2 font-serif text-4xl leading-[1.12] font-medium sm:text-5xl">
              {tContact("title")}
            </h1>
            {tContact("intro") && (
              <p className="text-dark-espresso-muted mt-3 text-base leading-relaxed sm:text-lg">
                {tContact("intro")}
              </p>
            )}
          </header>

          <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* Left Column: Reach Our Office & Direct Contact */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="space-y-6">
                <h2 className="text-antique-gold-dark font-serif text-2xl font-medium sm:text-3xl">
                  {tContact("detailsHeading")}
                </h2>

                <div className="space-y-1 text-sm">
                  <p className="text-dark-espresso flex items-center gap-2 font-semibold">
                    <MapPin
                      className="text-royal-wine h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>{tContact("addressLabel")}</span>
                  </p>
                  <p className="text-dark-espresso-muted">
                    {contact.address || "[PLACEHOLDER – replace with address]"}
                  </p>
                  {isRealValue(contact.address) && (
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(contact.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-royal-wine inline-flex min-h-11 items-center text-xs font-medium hover:underline"
                    >
                      {tContact("mapLink")}
                    </a>
                  )}
                </div>

                <div className="space-y-1 text-sm">
                  <p className="text-dark-espresso flex items-center gap-2 font-semibold">
                    <Phone
                      className="text-royal-wine h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>{tContact("callLabel")}</span>
                  </p>
                  {isRealValue(contact.phone) ? (
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                      className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-11 items-center"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    <p className="text-dark-espresso-muted">
                      {contact.phone || "[PLACEHOLDER – replace with phone]"}
                    </p>
                  )}
                </div>

                <div className="space-y-1 text-sm">
                  <p className="text-dark-espresso flex items-center gap-2 font-semibold">
                    <Mail
                      className="text-royal-wine h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>{tContact("emailLabel")}</span>
                  </p>
                  {isRealValue(contact.email) ? (
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-11 items-center"
                    >
                      {contact.email}
                    </a>
                  ) : (
                    <p className="text-dark-espresso-muted">
                      {contact.email || "[PLACEHOLDER – replace with email]"}
                    </p>
                  )}
                </div>

                {cleanWa && (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{tCommon("whatsappLabel")}</span>
                  </a>
                )}

                <div className="border-warm-ivory-border text-dark-espresso-muted border-t pt-4 text-xs">
                  <p className="text-dark-espresso mb-1 font-semibold tracking-wider uppercase">
                    {tContact("socialLabel")}
                  </p>
                  <p>{social.instagram || "[PLACEHOLDER – Instagram]"}</p>
                </div>

                <div className="border-antique-gold/40 bg-warm-ivory-muted relative aspect-[16/10] w-full max-w-sm overflow-hidden rounded-xl border shadow-xs">
                  <SephImage
                    src={siteImages.contactOffice}
                    alt="Ethiopian Orthodox church courtyard"
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 1024px) 100vw, 380px"
                  />
                </div>
              </div>
            </aside>

            {/* Right Column: Elevated Consultation Card */}
            <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-2xl border p-6 shadow-md sm:p-8 lg:col-span-7">
              <h2 className="text-dark-espresso mb-6 font-serif text-2xl font-medium sm:text-3xl">
                {tCommon("requestConsultation")}
              </h2>
              <ContactInquiryForm
                turnstileSiteKey={
                  process.env.TURNSTILE_SITE_KEY || "1x00000000000000000000AA"
                }
                whatsappNumber={whatsapp}
                prefilledSubject={prefilled}
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

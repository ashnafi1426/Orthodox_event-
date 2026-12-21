import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { Section } from "@/components/ui/Section";

export const dynamic = "force-dynamic";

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
    namespace: "footer",
  });

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: "/privacy",
    title: `${t("privacy")} | SEPHÉLIA Orthodox Events`,
    description: t("privacy"),
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [tFooter, page] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "footer" }),
    db.page.findUnique({
      where: { key: "privacy" },
      include: { translations: true },
    }),
  ]);

  const tr =
    page?.translations.find((t) => t.locale === resolvedLocale) ??
    page?.translations.find((t) => t.locale === "en");

  const bodyObj = (tr?.body ?? {}) as { html?: string };
  const rawHtml =
    bodyObj.html?.trim() ||
    `<p>[PLACEHOLDER – legal review required] SEPHÉLIA Orthodox Events collects consultation inquiry details and RSVP responses solely to coordinate your event. IP addresses are stored only in salted hashed form, and analytics scripts load only after your explicit consent. Contact us to request export or deletion of your data.</p>`;

  return (
    <>
      <Section
        eyebrow="SEPHÉLIA"
        heading={tr?.title || tFooter("privacy")}
        headingAs="h1"
      >
        <div
          className="prose prose-base text-dark-espresso-muted max-w-3xl"
          dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(rawHtml) }}
        />
      </Section>
    </>
  );
}

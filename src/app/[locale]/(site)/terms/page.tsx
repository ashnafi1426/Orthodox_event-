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
    pathname: "/terms",
    title: `${t("terms")} | SEPHÉLIA Orthodox Events`,
    description: t("terms"),
  });
}

export default async function TermsOfServicePage({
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
      where: { key: "terms" },
      include: { translations: true },
    }),
  ]);

  const tr =
    page?.translations.find((t) => t.locale === resolvedLocale) ??
    page?.translations.find((t) => t.locale === "en");

  const bodyObj = (tr?.body ?? {}) as { html?: string };
  const rawHtml =
    bodyObj.html?.trim() ||
    `<p>[PLACEHOLDER – legal review required] Use of the SEPHÉLIA Orthodox Events website and Digital Invitations platform is subject to agreed consultation terms, client photo permissions, and applicable Ethiopian law.</p>`;

  return (
    <>
      <Section
        eyebrow="SEPHÉLIA"
        heading={tr?.title || tFooter("terms")}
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

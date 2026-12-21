import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { Section } from "@/components/ui/Section";
import { DesignSystemShowcase } from "@/components/sections/DesignSystemShowcase";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: "/design-system",
    title: "Design System | SEPHÉLIA",
    noIndex: true,
  });
}

const swatches = [
  {
    name: "Royal Wine",
    hex: "#A52E3B",
    className: "bg-royal-wine text-warm-ivory",
  },
  {
    name: "Burnt Orange",
    hex: "#D66A27",
    className: "bg-burnt-orange text-dark-espresso",
  },
  {
    name: "Antique Gold",
    hex: "#C6A15B",
    className: "bg-antique-gold text-dark-espresso",
  },
  {
    name: "Warm Ivory",
    hex: "#F6EFE3",
    className:
      "bg-warm-ivory text-dark-espresso border border-warm-ivory-border",
  },
  {
    name: "Dark Espresso",
    hex: "#33221F",
    className: "bg-dark-espresso text-warm-ivory",
  },
];

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "designSystem",
  });

  return (
    <>
      <Section
        eyebrow={t("eyebrow")}
        heading={t("title")}
        headingAs="h1"
        intro={t("intro")}
        tone="ivory"
      >
        <div className="space-y-12">
          <div>
            <h2 className="mb-6 text-2xl font-medium">{t("colorsHeading")}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {swatches.map((swatch) => (
                <div
                  key={swatch.hex}
                  className={`rounded-sm p-5 ${swatch.className}`}
                >
                  <p className="text-sm font-semibold">{swatch.name}</p>
                  <p className="mt-1 font-mono text-xs">{swatch.hex}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-6 text-2xl font-medium">
              {t("typographyHeading")}
            </h2>
            <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
              <p className="font-heading text-3xl font-medium">
                {t("sampleHeadingEn")}
              </p>
              <p lang="am" className="font-serif text-2xl leading-[1.32]">
                {t("sampleHeadingAm")}
              </p>
              <p
                lang="am"
                className="text-dark-espresso-muted text-base leading-[1.8]"
              >
                {t("sampleBodyAm")}
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section heading={t("componentsHeading")} tone="soft">
        <DesignSystemShowcase />
      </Section>
    </>
  );
}

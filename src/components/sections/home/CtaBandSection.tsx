import { useLocale, useTranslations } from "next-intl";
import { use } from "react";
import { TrackedAnchor, TrackedLink } from "@/components/layout/TrackedLink";
import { getPublicSiteSettings } from "@/modules/content/site-settings";
import type { AppLocale } from "@/modules/i18n/routing";
import { Container } from "@/components/ui/Container";

export interface CtaBandSectionProps {
  heading: string;
  body: string;
  buttonLabel: string;
}

export function CtaBandSection({
  heading,
  body,
  buttonLabel,
}: CtaBandSectionProps) {
  const t = useTranslations("common");
  const settings = use(getPublicSiteSettings(useLocale() as AppLocale));
  const whatsappDigits = settings.whatsapp.replace(/[^\d]/g, "");

  return (
    <section className="bg-royal-wine brand-pattern text-warm-ivory py-16 md:py-20">
      <Container size="narrow" className="text-center">
        <h2 className="text-warm-ivory text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
          {heading}
        </h2>
        <p className="text-warm-ivory/95 mx-auto mt-4 max-w-xl text-base sm:text-lg">
          {body}
        </p>
        <div className="border-warm-ivory/20 bg-warm-ivory/12 mt-9 flex flex-wrap items-center justify-center gap-4 rounded-lg border p-5">
          <TrackedLink
            event="cta_click"
            placement="cta_band"
            href="/contact#consultation"
            className="bg-warm-ivory text-royal-wine hover:bg-dark-espresso hover:text-warm-ivory inline-flex min-h-12 items-center justify-center rounded-sm px-8 py-3.5 text-base font-semibold transition-colors"
          >
            {buttonLabel}
          </TrackedLink>
          {whatsappDigits && (
            <TrackedAnchor
              event="whatsapp_click"
              placement="cta_band"
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border-warm-ivory/60 text-warm-ivory hover:bg-warm-ivory/10 inline-flex min-h-12 items-center justify-center rounded-sm border px-8 py-3.5 text-base font-semibold transition-colors"
            >
              {t("whatsappLabel")}
            </TrackedAnchor>
          )}
        </div>
      </Container>
    </section>
  );
}

import { ArrowRight, Check } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface TemplatePreviewItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  previewImage: string | null;
}

export type InvitationSampleKey =
  | "sampleFamily"
  | "sampleDay"
  | "sampleNames"
  | "sampleDateVenue"
  | "sampleDateChurchVenue"
  | "sampleRsvp";

export interface InvitationsTeaserSectionProps {
  /** Localized text for the decorative example cards. */
  sample: (key: InvitationSampleKey) => string;
  eyebrow: string;
  heading: string;
  body: string;
  featuresLabel?: string;
  ctaLabel: string;
  placeholderLabel: string;
  templates: TemplatePreviewItem[];
}

export function InvitationsTeaserSection({
  sample,
  eyebrow,
  heading,
  body,
  featuresLabel = "Custom names & details · Church & venue map link · RSVP · WhatsApp sharing",
  ctaLabel,
  placeholderLabel,
  templates,
}: InvitationsTeaserSectionProps) {
  const showPlaceholders = templates.length === 0;

  return (
    <Section tone="ivory">
      <ScrollReveal>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <p className="text-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {eyebrow}
            </p>
            <h2 className="text-espresso text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
              {heading}
            </h2>
            <p className="text-espresso/85 text-base leading-relaxed sm:text-lg">
              {body}
            </p>
            <ul className="text-espresso/80 space-y-3 text-sm">
              {featuresLabel.split(" · ").map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <Check
                    className="text-wine mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="pt-1">
              <Link
                href="/invitations"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                })}
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="sm:bg-warm-ivory-muted brand-pattern-light sm:rounded-3xl sm:p-8 lg:p-10">
              {showPlaceholders ? (
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
                  {/* Left Ivory Card */}
                  <div className="border-antique-gold/40 bg-warm-ivory hidden aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:flex sm:-rotate-3 lg:p-5">
                    <span className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
                      {placeholderLabel}
                    </span>
                    <div className="space-y-1.5">
                      <p className="text-dark-espresso font-serif text-lg font-medium">
                        {sample("sampleFamily")}
                      </p>
                      <p className="text-dark-espresso-muted text-xs">
                        {sample("sampleDateVenue")}
                      </p>
                    </div>
                    <span className="bg-antique-gold/60 mx-auto h-px w-8" />
                  </div>

                  {/* Center Elevated Phone Mockup Card */}
                  <div className="border-dark-espresso bg-warm-ivory mx-auto w-full max-w-[230px] rounded-[24px] border-4 p-4 text-center shadow-lg">
                    <div className="bg-dark-espresso/20 mx-auto mb-3 h-1 w-10 rounded-full" />
                    <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
                      SEPHÉLIA
                    </p>
                    <p className="text-dark-espresso mt-3 font-serif text-xl leading-tight font-medium">
                      {sample("sampleNames")}
                    </p>
                    <p className="text-dark-espresso-muted mt-2 text-xs">
                      {sample("sampleDateChurchVenue")}
                    </p>
                    <div className="bg-royal-wine text-warm-ivory mt-4 inline-block rounded-md px-4 py-1.5 text-xs font-medium">
                      {sample("sampleRsvp")}
                    </div>
                  </div>

                  {/* Right Royal Wine Card */}
                  <div className="border-antique-gold/30 bg-royal-wine text-warm-ivory hidden aspect-[3/4] flex-col justify-between rounded-xl border p-4 text-center shadow-sm sm:flex sm:rotate-3 lg:p-5">
                    <span className="text-warm-ivory/90 text-xs font-semibold tracking-[0.16em] uppercase">
                      {placeholderLabel}
                    </span>
                    <div className="space-y-1.5">
                      <p className="text-warm-ivory font-serif text-lg font-medium">
                        {sample("sampleDay")}
                      </p>
                      <p className="text-warm-ivory/95 text-xs">
                        {sample("sampleDateVenue")}
                      </p>
                    </div>
                    <span className="bg-antique-gold/60 mx-auto h-px w-8" />
                  </div>
                </div>
              ) : (
                <div className="swipe-row grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
                  {templates.map((tpl, idx) => (
                    <Link
                      key={tpl.id}
                      href={`/invitations/${tpl.slug}`}
                      className={`group lift-card flex flex-col overflow-hidden ${
                        idx === 1 ? "sm:scale-[1.04]" : ""
                      }`}
                    >
                      <div className="bg-warm-ivory-muted relative aspect-[3/4] w-full">
                        {tpl.previewImage ? (
                          <SephImage
                            src={tpl.previewImage}
                            alt={tpl.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 20vw"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className={`flex h-full flex-col items-center justify-center gap-4 p-4 text-center ${
                              idx === 1
                                ? "bg-royal-wine text-warm-ivory"
                                : "bg-warm-ivory text-royal-wine"
                            }`}
                          >
                            <span className="bg-antique-gold h-px w-8" />
                            <span className="font-serif text-lg leading-snug font-medium">
                              {sample("sampleNames")}
                            </span>
                            <span className="text-xs">
                              {sample("sampleDateChurchVenue")}
                            </span>
                            <span className="bg-antique-gold h-px w-8" />
                          </div>
                        )}
                      </div>
                      <div className="p-3 text-center">
                        <p className="text-dark-espresso group-hover:text-royal-wine text-sm font-medium">
                          {tpl.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </Section>
  );
}

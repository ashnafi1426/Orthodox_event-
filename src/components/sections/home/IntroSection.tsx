import { ArrowRight } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";

export interface IntroSectionProps {
  eyebrow: string;
  heading: string;
  body: string;
  linkLabel: string;
  primaryPhotoPlaceholder: string;
  secondaryPhotoPlaceholder: string;
  primaryImageUrl?: string | null;
  secondaryImageUrl?: string | null;
}

export function IntroSection({
  eyebrow,
  heading,
  body,
  linkLabel,
  primaryPhotoPlaceholder,
  secondaryPhotoPlaceholder,
  primaryImageUrl,
  secondaryImageUrl,
}: IntroSectionProps) {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <Section id="introduction" tone="ivory" className="md:py-28">
      <ScrollReveal>
        <div className="grid grid-cols-1 items-center gap-14 md:grid-cols-2 md:gap-12 lg:gap-20">
          <div className="relative mx-auto w-full max-w-md px-4 pb-12 sm:pr-16">
            <div className="tilt-frame">
              <div className="bg-warm-ivory-muted relative aspect-[4/5] w-full overflow-hidden rounded-2xl shadow-xl">
                <SephImage
                  src={primaryImageUrl || "/images/home-intro-church.jpg"}
                  alt={primaryPhotoPlaceholder}
                  fill
                  sizes="(max-width: 1024px) 90vw, 32vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="border-ivory bg-warm-ivory-muted absolute right-2 bottom-0 z-10 aspect-square w-2/5 overflow-hidden rounded-2xl border-4 shadow-xl">
              <SephImage
                src={secondaryImageUrl || "/images/home-intro-detail.jpg"}
                alt={secondaryPhotoPlaceholder}
                fill
                sizes="(max-width: 1024px) 40vw, 14vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {eyebrow}
            </p>
            <h2 className="font-heading text-espresso text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
              {heading}
            </h2>
            {paragraphs.map((p, idx) => (
              <p
                key={idx}
                className={
                  idx > 0
                    ? "border-wine text-espresso/80 border-l-2 pl-5 text-base leading-relaxed italic"
                    : "text-espresso/80 text-base leading-relaxed"
                }
              >
                {p}
              </p>
            ))}
            <div className="pt-2">
              <Link
                href="/about"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                })}
              >
                <span>{linkLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </Section>
  );
}

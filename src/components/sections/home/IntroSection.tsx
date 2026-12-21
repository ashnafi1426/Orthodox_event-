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
    <Section id="introduction" tone="ivory">
      <ScrollReveal>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {eyebrow}
            </p>
            <h2 className="font-heading text-dark-espresso text-3xl font-medium sm:text-4xl lg:text-5xl">
              {heading}
            </h2>
            <div className="space-y-4">
              {paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-dark-espresso-muted max-w-lg text-base leading-relaxed"
                >
                  {p}
                </p>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className={buttonClasses({
                  variant: "secondary",
                  size: "md",
                  className: "border-royal-wine/60 gap-2 rounded-md px-5",
                })}
              >
                <span>{linkLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 items-start gap-5 lg:col-span-6">
            <div className="border-antique-gold/40 bg-warm-ivory-soft relative aspect-[3/4] w-full overflow-hidden rounded-xl border shadow-md">
              <SephImage
                src={primaryImageUrl || "/images/home-intro-church.jpg"}
                alt={primaryPhotoPlaceholder}
                fill
                sizes="(max-width: 1024px) 50vw, 24vw"
                className="object-cover"
              />
            </div>
            <div className="border-antique-gold/40 bg-warm-ivory-soft relative mt-8 aspect-[3/4] w-full overflow-hidden rounded-xl border shadow-md sm:mt-14">
              <SephImage
                src={secondaryImageUrl || "/images/home-intro-detail.jpg"}
                alt={secondaryPhotoPlaceholder}
                fill
                sizes="(max-width: 1024px) 50vw, 24vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </ScrollReveal>
    </Section>
  );
}

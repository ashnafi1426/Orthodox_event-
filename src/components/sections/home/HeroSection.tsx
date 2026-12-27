import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import { TrackedLink } from "@/components/layout/TrackedLink";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CurveEdge } from "@/components/ui/CurveEdge";

export interface HeroSectionProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaServices: string;
  ctaConsultation: string;
  cardHeading: string;
  cardBody: string;
  imageAlt: string;
  heroImageUrl?: string | null;
}

export function HeroSection({
  eyebrow,
  title,
  subtitle,
  ctaServices,
  ctaConsultation,
  cardHeading,
  cardBody,
  imageAlt,
  heroImageUrl,
}: HeroSectionProps) {
  const displayImage = heroImageUrl || "/images/hero.jpg";
  const titleLines = title
    .split(/(?<=[.!?።])\s+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section className="bg-espresso text-ivory relative isolate flex flex-col overflow-hidden md:min-h-[calc(100svh-108px)] md:justify-center">
      {/* Phone: clean photo above the text. Tablet and up: full-width photo behind it. */}
      <div className="relative aspect-[4/3] w-full md:absolute md:inset-0 md:-z-10 md:aspect-auto">
        <Image
          src={displayImage}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_62%]"
        />
        <div
          aria-hidden="true"
          className="from-espresso/90 via-espresso/50 absolute inset-0 hidden bg-gradient-to-r to-transparent md:block"
        />
      </div>

      <Container className="relative py-10 pb-16 md:pt-20 md:pb-36">
        <div className="max-w-lg space-y-5">
          <p className="text-gold text-xs font-semibold tracking-[0.2em] uppercase">
            {eyebrow}
          </p>

          <h1 className="font-heading text-ivory text-4xl tracking-tight sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
            {titleLines.length > 1
              ? titleLines.map((line, idx) => (
                  <span key={idx} className="block">
                    {line}
                  </span>
                ))
              : title}
          </h1>

          <p className="text-ivory/90 text-base leading-relaxed">{subtitle}</p>

          <div className="glass-panel p-6">
            <h2 className="text-ivory text-2xl">{cardHeading}</h2>
            <p className="text-ivory/85 mt-1.5 text-sm leading-relaxed">
              {cardBody}
            </p>
            <TrackedLink
              event="cta_click"
              placement="hero"
              href="/contact#consultation"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "hover:bg-ivory hover:text-espresso mt-4 w-full",
              })}
            >
              {ctaConsultation}
            </TrackedLink>
          </div>

          <Link
            href="/services"
            className="text-ivory hover:text-gold inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4 transition-colors"
          >
            <span>{ctaServices}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>

      <CurveEdge className="text-ivory" />
    </section>
  );
}

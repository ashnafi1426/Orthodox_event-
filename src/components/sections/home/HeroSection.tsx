import { Link } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SephImage } from "@/components/ui/SephImage";

export interface HeroSectionProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaServices: string;
  ctaConsultation: string;
  scrollDiscover: string;
  mediaPlaceholder: string;
  heroImageUrl?: string | null;
}

export function HeroSection({
  eyebrow,
  title,
  subtitle,
  ctaServices,
  ctaConsultation,
  heroImageUrl,
}: HeroSectionProps) {
  const displayImage = heroImageUrl || "/images/home-hero.jpg";

  return (
    <section className="bg-dark-espresso text-warm-ivory relative overflow-hidden">
      <Container size="wide" className="relative py-14 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="text-antique-gold text-xs font-semibold tracking-[0.2em] uppercase">
              {eyebrow}
            </p>

            <h1 className="font-heading text-warm-ivory text-4xl font-medium tracking-tight sm:text-5xl lg:text-[56px] lg:leading-[1.12]">
              {title}
            </h1>

            <p className="text-warm-ivory-muted max-w-xl text-base leading-relaxed sm:text-lg">
              {subtitle}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/services"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "rounded-md",
                })}
              >
                {ctaServices}
              </Link>
              <Link
                href="/contact#consultation"
                className={buttonClasses({
                  variant: "secondary",
                  size: "lg",
                  className:
                    "border-warm-ivory/60 text-warm-ivory hover:bg-warm-ivory/10 rounded-md",
                })}
              >
                {ctaConsultation}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="border-antique-gold/30 bg-dark-espresso-hover relative aspect-[5/4] w-full overflow-hidden rounded-xl border shadow-lg">
              <SephImage
                src={displayImage}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

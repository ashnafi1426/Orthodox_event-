import { ArrowRight } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import { Section } from "@/components/ui/Section";
import { SephImage } from "@/components/ui/SephImage";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface ServiceCategoryCard {
  id: string;
  slug: string;
  image: string | null;
  title: string;
  description: string;
}

export interface ServicesSectionProps {
  eyebrow: string;
  heading: string;
  fallbackDesc: string;
  categories: ServiceCategoryCard[];
}

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  "orthodox-weddings": "/images/home-hero.jpg",
  "baptism-christening": "/images/service-religious-celebrations.jpg",
  "religious-celebrations": "/images/service-religious-celebrations.jpg",
  "religious-family-celebrations": "/images/service-family-events.jpg",
  "family-private-events": "/images/service-family-events.jpg",
  "church-community-events": "/images/service-institutional-events.jpg",
  "orthodox-institutional-events": "/images/service-institutional-events.jpg",
  "diaspora-destination-coordination": "/images/service-event-production.jpg",
  "event-production-coordination": "/images/service-event-production.jpg",
};

export function getServiceCategoryImage(
  slug: string,
  dbImage?: string | null
): string | null {
  return dbImage || CATEGORY_FALLBACK_IMAGES[slug] || null;
}

export function ServicesSection({
  eyebrow,
  heading,
  fallbackDesc,
  categories,
}: ServicesSectionProps) {
  return (
    <Section eyebrow={eyebrow} heading={heading} tone="soft">
      <ScrollReveal>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-6">
          {categories.map((cat, index) => {
            const isTopRow = index < 2;
            const imgSrc = getServiceCategoryImage(cat.slug, cat.image);
            return (
              <Link
                key={cat.id}
                href={`/services/${cat.slug}`}
                className={`group border-warm-ivory-border bg-warm-ivory flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  isTopRow ? "md:col-span-3" : "md:col-span-2"
                }`}
              >
                <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden">
                  {imgSrc ? (
                    <SephImage
                      src={imgSrc}
                      alt={cat.title}
                      fill
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes={
                        isTopRow
                          ? "(max-width: 768px) 100vw, 50vw"
                          : "(max-width: 768px) 100vw, 33vw"
                      }
                    />
                  ) : (
                    <div className="from-royal-wine/15 to-warm-ivory-muted flex h-full w-full items-end bg-gradient-to-br p-4">
                      <span className="bg-dark-espresso/85 text-warm-ivory rounded-sm px-2.5 py-1 text-[11px]">
                        [PLACEHOLDER – {cat.title} photo]
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                  <div>
                    <h3 className="text-dark-espresso group-hover:text-royal-wine font-serif text-xl font-medium transition-colors sm:text-2xl">
                      {cat.title}
                    </h3>
                    <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                      {cat.description || fallbackDesc}
                    </p>
                  </div>
                  <div className="text-royal-wine inline-flex items-center gap-1.5 text-sm font-medium">
                    <span>View service</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </ScrollReveal>
    </Section>
  );
}

import { ArrowRight } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SephImage } from "@/components/ui/SephImage";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface PortfolioProjectCard {
  id: string;
  slug: string;
  category: string;
  title: string;
  concept: string;
  imageUrl: string | null;
  imageAlt: string;
}

export interface PortfolioSectionProps {
  eyebrow: string;
  heading: string;
  viewAllLabel: string;
  placeholderCategory: string;
  placeholderTitle: string;
  placeholderDesc: string;
  projects: PortfolioProjectCard[];
  fallbackPreviews?: Array<{ image: string; category: string }>;
}

const PORTFOLIO_PLACEHOLDER_PREVIEWS = [
  {
    image: "/images/wedding-featured-1.jpg",
    category: "Orthodox Weddings",
  },
  {
    image: "/images/service-religious-celebrations.jpg",
    category: "Religious Celebrations",
  },
  {
    image: "/images/service-family-events.jpg",
    category: "Family & Private Events",
  },
  {
    image: "/images/service-event-production.jpg",
    category: "Event Production",
  },
];

export function PortfolioSection({
  eyebrow,
  heading,
  viewAllLabel,
  placeholderCategory,
  placeholderTitle,
  placeholderDesc,
  projects,
  fallbackPreviews,
}: PortfolioSectionProps) {
  const showPlaceholders = projects.length === 0;
  const previewItems =
    fallbackPreviews && fallbackPreviews.length > 0
      ? fallbackPreviews
      : PORTFOLIO_PLACEHOLDER_PREVIEWS;

  return (
    <section className="bg-warm-ivory-soft py-16 md:py-24 lg:py-28">
      <Container>
        <ScrollReveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-royal-wine mb-2 text-xs font-semibold tracking-[0.18em] uppercase">
                {eyebrow}
              </p>
              <h2 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl lg:text-5xl">
                {heading}
              </h2>
            </div>
            <Link
              href="/portfolio"
              className={buttonClasses({
                variant: "primary",
                className: "gap-2 rounded-md",
              })}
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {showPlaceholders
              ? previewItems.map((preview, idx) => (
                  <article
                    key={preview.image}
                    className="group border-warm-ivory-border bg-warm-ivory flex flex-col overflow-hidden rounded-xl border shadow-xs"
                  >
                    <div className="bg-warm-ivory-muted relative aspect-[4/3] overflow-hidden">
                      <SephImage
                        src={preview.image}
                        alt={`${placeholderTitle} ${idx + 1}`}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                    <div className="flex flex-1 flex-col space-y-2.5 p-5">
                      <span className="bg-warm-ivory-muted text-dark-espresso-muted inline-block w-fit rounded-full px-3 py-1 text-[11px] font-medium">
                        {preview.category || placeholderCategory}
                      </span>
                      <h3 className="text-dark-espresso font-serif text-xl font-medium">
                        {placeholderTitle}
                      </h3>
                      <p className="text-dark-espresso-muted text-sm leading-relaxed">
                        {placeholderDesc}
                      </p>
                    </div>
                  </article>
                ))
              : projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/portfolio/${project.slug}`}
                    className="group border-warm-ivory-border bg-warm-ivory flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="bg-warm-ivory-muted relative aspect-[4/3] overflow-hidden">
                      {project.imageUrl ? (
                        <SephImage
                          src={project.imageUrl}
                          alt={project.imageAlt}
                          fill
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      ) : (
                        <div className="text-dark-espresso-muted flex h-full items-end p-4 text-xs">
                          [PLACEHOLDER – photo]
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col space-y-2.5 p-5">
                      <span className="bg-warm-ivory-muted text-dark-espresso-muted inline-block w-fit rounded-full px-3 py-1 text-[11px] font-medium">
                        {project.category.replace(/_/g, " ")}
                      </span>
                      <h3 className="text-dark-espresso group-hover:text-royal-wine font-serif text-xl font-medium transition-colors">
                        {project.title}
                      </h3>
                      {project.concept && (
                        <p className="text-dark-espresso-muted text-sm leading-relaxed">
                          {project.concept}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}

import { ArrowRight } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PhotoFallback } from "@/components/ui/PhotoFallback";
import { SephImage } from "@/components/ui/SephImage";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface PortfolioProjectCard {
  id: string;
  slug: string;
  categoryLabel: string;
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
  sampleImageLabel?: string;
  fallbackPreviews?: Array<{
    image: string;
    category: string;
    title?: string;
    description?: string;
  }>;
}

export function PortfolioSection({
  eyebrow,
  heading,
  viewAllLabel,
  placeholderCategory,
  placeholderTitle,
  placeholderDesc,
  projects,
  sampleImageLabel = "Sample image",
  fallbackPreviews,
}: PortfolioSectionProps) {
  const showPlaceholders = projects.length === 0;
  const previewItems = fallbackPreviews ?? [];

  return (
    <section className="bg-warm-ivory-soft overflow-hidden py-16 md:py-24">
      <Container>
        <ScrollReveal>
          <div className="mx-auto mb-12 max-w-2xl text-center md:mb-14">
            <p className="text-wine mb-3 text-xs font-semibold tracking-[0.18em] uppercase">
              {eyebrow}
            </p>
            <h2 className="text-espresso text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
              {heading}
            </h2>
          </div>

          <div
            className="swipe-row grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            {...(showPlaceholders && {
              role: "group",
              tabIndex: 0,
              "aria-label": heading,
            })}
          >
            {showPlaceholders
              ? previewItems.map((preview, idx) => {
                  const cardTitle = preview.title ?? placeholderTitle;
                  const cardDesc = preview.description ?? placeholderDesc;
                  return (
                    <article
                      key={preview.image}
                      className="group lift-card flex flex-col overflow-hidden"
                    >
                      <div className="bg-espresso/5 relative aspect-[4/3] overflow-hidden">
                        <SephImage
                          src={preview.image}
                          alt={`${preview.category || placeholderCategory} ${sampleImageLabel} ${idx + 1}`}
                          fill
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                        <span className="bg-espresso/85 text-ivory absolute bottom-2.5 left-2.5 rounded-sm px-2.5 py-1 text-xs font-medium">
                          {sampleImageLabel}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col space-y-2.5 p-5">
                        <span className="text-wine inline-block w-fit text-xs font-semibold tracking-wider uppercase">
                          {preview.category || placeholderCategory}
                        </span>
                        <h3 className="text-espresso font-serif text-xl font-medium">
                          {cardTitle}
                        </h3>
                        <p className="text-espresso/80 text-sm leading-relaxed">
                          {cardDesc}
                        </p>
                      </div>
                    </article>
                  );
                })
              : projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/portfolio/${project.slug}`}
                    className="group lift-card flex flex-col overflow-hidden"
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
                        <PhotoFallback />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col space-y-2.5 p-5">
                      <span className="text-wine inline-block w-fit text-xs font-semibold tracking-wider uppercase">
                        {project.categoryLabel}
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

          <div className="mt-12 flex justify-center">
            <Link
              href="/portfolio"
              className={buttonClasses({ variant: "primary", size: "lg" })}
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}

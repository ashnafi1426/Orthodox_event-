import { Link } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PhotoFallback } from "@/components/ui/PhotoFallback";
import { SephImage } from "@/components/ui/SephImage";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface WeddingCardItem {
  id: string;
  slug: string;
  title: string;
  location: string | null;
  eventDate: string | null;
  imageUrl: string | null;
  imageAlt: string;
}

export interface FeaturedWeddingsSectionProps {
  eyebrow: string;
  heading: string;
  viewAllLabel: string;
  placeholderTitle: string;
  placeholderMeta: string;
  weddings: WeddingCardItem[];
  fallbackImages?: string[];
}

const FEATURED_WEDDING_PREVIEWS = [
  "/images/wedding-featured-1.jpg",
  "/images/wedding-featured-2.jpg",
  "/images/wedding-featured-3.jpg",
];

export function FeaturedWeddingsSection({
  eyebrow,
  heading,
  viewAllLabel,
  placeholderTitle,
  placeholderMeta,
  weddings,
  fallbackImages,
}: FeaturedWeddingsSectionProps) {
  const showPlaceholders = weddings.length === 0;
  const previewImages =
    fallbackImages && fallbackImages.length > 0
      ? fallbackImages
      : FEATURED_WEDDING_PREVIEWS;

  return (
    <section className="bg-espresso brand-pattern text-ivory overflow-hidden py-16 md:py-24">
      <Container>
        <ScrollReveal>
          <div className="mx-auto mb-12 max-w-2xl text-center md:mb-14">
            <p className="text-gold mb-3 text-xs font-semibold tracking-[0.18em] uppercase">
              {eyebrow}
            </p>
            <h2 className="text-ivory text-3xl tracking-tight sm:text-4xl lg:text-[44px]">
              {heading}
            </h2>
          </div>

          <div
            className="swipe-row grid grid-cols-1 gap-7 sm:grid-cols-3"
            {...(showPlaceholders && {
              role: "group",
              tabIndex: 0,
              "aria-label": heading,
            })}
          >
            {showPlaceholders
              ? previewImages.map((imgSrc, idx) => (
                  <article key={imgSrc} className="group">
                    <div className="bg-ivory/5 relative aspect-[4/3] overflow-hidden rounded-xl shadow-[0_20px_50px_rgb(0_0_0/0.35)]">
                      <SephImage
                        src={imgSrc}
                        alt={`${placeholderTitle} ${idx + 1}`}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="pt-5 text-center">
                      <h3 className="text-ivory font-serif text-xl font-medium">
                        {placeholderTitle}
                      </h3>
                      <p className="text-ivory/75 mt-1 text-xs">
                        {placeholderMeta}
                      </p>
                    </div>
                  </article>
                ))
              : weddings.map((w) => (
                  <Link
                    key={w.id}
                    href={`/portfolio/${w.slug}`}
                    className="group block"
                  >
                    <div className="bg-ivory/5 relative aspect-[4/3] overflow-hidden rounded-xl shadow-[0_20px_50px_rgb(0_0_0/0.35)]">
                      {w.imageUrl ? (
                        <SephImage
                          src={w.imageUrl}
                          alt={w.imageAlt}
                          fill
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      ) : (
                        <PhotoFallback />
                      )}
                    </div>
                    <div className="pt-5 text-center">
                      <h3 className="text-ivory group-hover:text-gold font-serif text-xl font-medium transition-colors">
                        {w.title}
                      </h3>
                      {(w.location || w.eventDate) && (
                        <p className="text-ivory/75 mt-1 text-xs">
                          {[w.location, w.eventDate]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link
              href="/weddings"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "hover:bg-ivory hover:text-espresso",
              })}
            >
              {viewAllLabel}
            </Link>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}

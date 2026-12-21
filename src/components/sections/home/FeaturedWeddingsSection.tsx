import { Link } from "@/modules/i18n/navigation";
import { Container } from "@/components/ui/Container";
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
    <section className="bg-warm-ivory py-16 md:py-24 lg:py-28">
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
              href="/weddings"
              className="border-warm-ivory-border text-dark-espresso hover:border-royal-wine hover:text-royal-wine inline-flex min-h-11 items-center rounded-full border px-5 py-2 text-xs font-medium transition-colors"
            >
              {viewAllLabel}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {showPlaceholders
              ? previewImages.map((imgSrc, idx) => (
                  <article key={imgSrc} className="group">
                    <div className="bg-warm-ivory-muted relative aspect-[4/3] overflow-hidden rounded-xl shadow-xs">
                      <SephImage
                        src={imgSrc}
                        alt={`${placeholderTitle} ${idx + 1}`}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="pt-4">
                      <h3 className="text-dark-espresso font-serif text-xl font-medium">
                        {placeholderTitle}
                      </h3>
                      <p className="text-dark-espresso-muted mt-1 text-xs">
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
                    <div className="bg-warm-ivory-muted relative aspect-[4/3] overflow-hidden rounded-xl shadow-xs">
                      {w.imageUrl ? (
                        <SephImage
                          src={w.imageUrl}
                          alt={w.imageAlt}
                          fill
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="text-dark-espresso-muted flex h-full items-end p-4 text-xs">
                          [PLACEHOLDER – photo]
                        </div>
                      )}
                    </div>
                    <div className="pt-4">
                      <h3 className="text-dark-espresso group-hover:text-royal-wine font-serif text-xl font-medium transition-colors">
                        {w.title}
                      </h3>
                      {(w.location || w.eventDate) && (
                        <p className="text-dark-espresso-muted mt-1 text-xs">
                          {[w.location, w.eventDate]
                            .filter(Boolean)
                            .join(" · ")}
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

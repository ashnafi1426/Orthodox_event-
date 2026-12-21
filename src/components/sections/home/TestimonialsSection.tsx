import { Section } from "@/components/ui/Section";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface TestimonialCardItem {
  id: string;
  authorName: string;
  eventType: string;
  quote: string;
  location: string;
}

export interface TestimonialsSectionProps {
  eyebrow: string;
  heading: string;
  testimonials: TestimonialCardItem[];
}

/**
 * Renders ONLY approved + consented real testimonials.
 * If none exist, hides the section entirely.
 */
export function TestimonialsSection({
  eyebrow,
  heading,
  testimonials,
}: TestimonialsSectionProps) {
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <Section eyebrow={eyebrow} heading={heading} tone="ivory">
      <ScrollReveal>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote
              key={item.id}
              className="border-antique-gold/60 flex flex-col justify-between border-t pt-6"
            >
              <p className="font-heading text-dark-espresso text-lg leading-relaxed italic sm:text-xl">
                “{item.quote}”
              </p>
              <footer className="text-dark-espresso-muted mt-5 text-xs">
                —{" "}
                <span className="text-dark-espresso font-medium">
                  {item.authorName}
                </span>
                {[item.eventType, item.location].filter(Boolean).length > 0 && (
                  <span>
                    {" · "}
                    {[item.eventType, item.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </footer>
            </blockquote>
          ))}
        </div>
      </ScrollReveal>
    </Section>
  );
}

import { Quote } from "lucide-react";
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
    <Section
      eyebrow={eyebrow}
      heading={heading}
      tone="ivory"
      className="brand-pattern-light"
    >
      <ScrollReveal>
        <div className="flex flex-wrap justify-center gap-8">
          {testimonials.map((item) => {
            const details = [item.eventType, item.location]
              .filter(Boolean)
              .join(" · ");
            return (
              <blockquote
                key={item.id}
                className="lift-card flex w-full flex-col p-8 md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)]"
              >
                <Quote
                  className="text-gold/60 h-9 w-9 rotate-180 fill-current"
                  strokeWidth={0}
                  aria-hidden="true"
                />
                <p className="text-espresso/85 mt-4 flex-1 text-base leading-relaxed">
                  “{item.quote}”
                </p>
                <footer className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="bg-wine text-ivory flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-semibold uppercase"
                  >
                    {Array.from(item.authorName.trim())[0]}
                  </span>
                  <span className="text-sm">
                    <span className="text-espresso block font-semibold">
                      {item.authorName}
                    </span>
                    {details && (
                      <span className="text-espresso/75 block text-xs">
                        {details}
                      </span>
                    )}
                  </span>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </ScrollReveal>
    </Section>
  );
}

import * as React from "react";
import { cn } from "@/lib/cn";
import { Container, type ContainerSize } from "./Container";

export type SectionTone = "ivory" | "soft" | "dark";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  eyebrow?: string;
  heading?: string;
  headingAs?: "h1" | "h2" | "h3";
  intro?: string;
  tone?: SectionTone;
  containerSize?: ContainerSize;
  centered?: boolean;
}

const toneClasses: Record<SectionTone, string> = {
  ivory: "bg-warm-ivory text-dark-espresso",
  soft: "bg-warm-ivory-soft text-dark-espresso",
  dark: "bg-dark-espresso text-warm-ivory",
};

/**
 * Editorial page section with generous vertical rhythm and optional eyebrow/heading/intro header.
 */
export function Section({
  eyebrow,
  heading,
  headingAs = "h2",
  intro,
  tone = "ivory",
  containerSize = "default",
  centered = false,
  className,
  children,
  ...props
}: SectionProps) {
  const HeadingTag = headingAs;
  const isDark = tone === "dark";

  return (
    <section
      className={cn("py-16 md:py-24 lg:py-28", toneClasses[tone], className)}
      {...props}
    >
      <Container size={containerSize}>
        {(eyebrow || heading || intro) && (
          <header
            className={cn(
              "mb-12 max-w-2xl md:mb-16",
              centered && "mx-auto text-center"
            )}
          >
            {eyebrow && (
              <p
                className={cn(
                  "mb-3 text-xs font-semibold tracking-[0.18em] uppercase",
                  isDark ? "text-antique-gold" : "text-royal-wine"
                )}
              >
                {eyebrow}
              </p>
            )}
            {heading && (
              <HeadingTag className="text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl">
                {heading}
              </HeadingTag>
            )}
            {intro && (
              <p
                className={cn(
                  "mt-4 text-base sm:text-lg",
                  isDark ? "text-warm-ivory-muted" : "text-dark-espresso-muted"
                )}
              >
                {intro}
              </p>
            )}
          </header>
        )}
        {children}
      </Container>
    </section>
  );
}

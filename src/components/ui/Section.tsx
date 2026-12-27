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
  ivory: "bg-ivory text-espresso",
  soft: "bg-warm-ivory-soft text-espresso",
  dark: "bg-espresso text-ivory",
};

/**
 * Editorial page section with generous vertical rhythm and an optional centred
 * eyebrow/heading/intro header. Alternate "soft" and "ivory" between sections.
 */
export function Section({
  eyebrow,
  heading,
  headingAs = "h2",
  intro,
  tone = "ivory",
  containerSize = "default",
  centered = true,
  className,
  children,
  ...props
}: SectionProps) {
  const HeadingTag = headingAs;
  const isDark = tone === "dark";

  return (
    <section
      className={cn(
        "relative overflow-hidden py-16 md:py-24",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      <Container size={containerSize}>
        {(eyebrow || heading || intro) && (
          <header
            className={cn(
              "mb-12 max-w-2xl md:mb-14",
              centered && "mx-auto text-center"
            )}
          >
            {eyebrow && (
              <p
                className={cn(
                  "mb-3 text-xs font-semibold tracking-[0.18em] uppercase",
                  isDark ? "text-gold" : "text-wine"
                )}
              >
                {eyebrow}
              </p>
            )}
            {heading && (
              <HeadingTag
                className={cn(
                  "text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[44px]",
                  isDark ? "text-ivory" : "text-espresso"
                )}
              >
                {heading}
              </HeadingTag>
            )}
            {intro && (
              <p
                className={cn(
                  "mt-4 text-base sm:text-lg",
                  isDark ? "text-ivory/80" : "text-espresso/75"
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

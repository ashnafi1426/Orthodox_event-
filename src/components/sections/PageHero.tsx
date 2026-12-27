import type * as React from "react";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { CurveEdge } from "@/components/ui/CurveEdge";
import { SephImage } from "@/components/ui/SephImage";

export interface PageHeroProps {
  eyebrow?: string;
  title: string;
  intro?: string;
  /** Photo behind the text. Without one, the brand pattern is shown. */
  imageSrc?: string | null;
  imageAlt?: string;
  /** Extra content on the right side (desktop) or below the text (phone). */
  media?: React.ReactNode;
  /** Centred, lower banner for lists, articles and detail pages. */
  compact?: boolean;
  /** Class with the background colour of the next section, as a text colour. */
  edgeClassName?: string;
  /** Buttons or extra text under the intro. */
  children?: React.ReactNode;
}

/**
 * Banner at the top of every inner page: photo under a dark overlay, page title,
 * and a curved bottom edge. It slides under the translucent site header.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  imageSrc,
  imageAlt = "",
  media,
  compact = false,
  edgeClassName,
  children,
}: PageHeroProps) {
  const stackMobile = !compact && !media;

  return (
    <section
      className={cn(
        "bg-espresso text-ivory relative isolate overflow-hidden",
        stackMobile && "flex flex-col"
      )}
    >
      {imageSrc ? (
        <div
          className={cn(
            stackMobile
              ? "relative aspect-[4/3] w-full md:absolute md:inset-0 md:-z-10 md:aspect-auto"
              : "absolute inset-0 -z-10"
          )}
        >
          <SephImage
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            focalY={0.35}
          />
          {compact ? (
            <div
              aria-hidden="true"
              className="bg-espresso/55 absolute inset-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className={cn(
                "from-espresso/90 via-espresso/45 absolute inset-0 bg-gradient-to-r to-transparent",
                stackMobile && "hidden md:block"
              )}
            />
          )}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="brand-pattern absolute inset-0 -z-10"
        />
      )}

      <Container
        className={cn(
          compact
            ? "pt-12 pb-20 text-center md:pt-16 md:pb-32"
            : stackMobile
              ? "py-10 pb-20 md:flex md:min-h-[540px] md:flex-col md:justify-center md:py-20 md:pb-36"
              : "pt-12 pb-20 md:py-20 md:pb-36"
        )}
      >
        <div
          className={cn(
            media &&
              "grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14"
          )}
        >
          <div
            className={cn(
              "space-y-5",
              media && "lg:col-span-6",
              !media && (compact ? "mx-auto max-w-3xl" : "max-w-xl")
            )}
          >
            {eyebrow && (
              <p className="text-gold text-xs font-semibold tracking-[0.2em] uppercase">
                {eyebrow}
              </p>
            )}
            <h1 className="text-ivory text-4xl leading-[1.12] break-words sm:text-5xl">
              {title}
            </h1>
            {intro && (
              <p className="text-ivory/90 text-base leading-relaxed sm:text-lg">
                {intro}
              </p>
            )}
            {children}
          </div>
          {media && <div className="lg:col-span-6">{media}</div>}
        </div>
      </Container>

      <CurveEdge className={edgeClassName} />
    </section>
  );
}

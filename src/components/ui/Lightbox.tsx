"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Film, X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface LightboxImage {
  src: string;
  alt: string;
  caption?: string;
  type?: "IMAGE" | "VIDEO";
}

export interface LightboxProps {
  images: LightboxImage[];
  previousLabel: string;
  nextLabel: string;
  closeLabel: string;
  className?: string;
}

/**
 * Editorial photo/video gallery with accessible keyboard (Esc, Left/Right) and touch-swipe lightbox modal.
 */
export function Lightbox({
  images,
  previousLabel,
  nextLabel,
  closeLabel,
  className,
}: LightboxProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const touchStartX = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length
        );
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, images.length]);

  const activeImage = activeIndex !== null ? images[activeIndex] : undefined;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || activeIndex === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX === undefined) return;
    const delta = endX - touchStartX.current;
    if (delta > 40) {
      setActiveIndex((activeIndex - 1 + images.length) % images.length);
    } else if (delta < -40) {
      setActiveIndex((activeIndex + 1) % images.length);
    }
    touchStartX.current = null;
  };

  return (
    <>
      <div
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
          className
        )}
      >
        {images.map((image, index) => (
          <button
            key={`${image.src}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={image.alt}
            className="group border-warm-ivory-border bg-warm-ivory-muted relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-sm border text-left"
          >
            {image.type === "VIDEO" ? (
              <div className="bg-dark-espresso text-warm-ivory flex h-full w-full items-center justify-center">
                <Film className="h-8 w-8" aria-hidden="true" />
              </div>
            ) : (
              <Image
                src={image.src}
                alt={image.alt}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            )}
          </button>
        ))}
      </div>

      {activeImage && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.alt}
          onClick={() => setActiveIndex(null)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="bg-dark-espresso/90 animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col items-center gap-4"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label={closeLabel}
              className="bg-dark-espresso/70 text-warm-ivory hover:bg-dark-espresso ml-auto inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="bg-dark-espresso relative aspect-[16/10] w-full overflow-hidden rounded-sm">
              {activeImage.type === "VIDEO" ? (
                <video
                  src={activeImage.src}
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              )}
            </div>

            <div className="text-warm-ivory flex w-full items-center justify-between gap-4">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + images.length) % images.length
                  )
                }
                aria-label={previousLabel}
                className="border-warm-ivory/30 hover:bg-warm-ivory/10 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border px-3"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <p className="text-warm-ivory-muted text-center text-sm">
                {activeImage.caption || activeImage.alt}
              </p>

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % images.length)
                }
                aria-label={nextLabel}
                className="border-warm-ivory/30 hover:bg-warm-ivory/10 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border px-3"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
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
              <div className="bg-dark-espresso text-warm-ivory relative h-full w-full">
                <video
                  src={`${image.src}#t=0.1`}
                  preload="metadata"
                  muted
                  playsInline
                  tabIndex={-1}
                  aria-hidden="true"
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-espresso/70 rounded-full p-3">
                    <Play className="h-7 w-7" aria-hidden="true" />
                  </span>
                </span>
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
          className="bg-espresso/95 animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col items-center gap-4"
          >
            <div className="flex w-full items-center justify-between gap-4">
              <span className="text-gold text-xs font-semibold tracking-widest uppercase tabular-nums">
                {activeIndex + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={closeLabel}
                className="bg-espresso text-ivory border-ivory/30 hover:bg-ivory/10 focus-visible:ring-gold inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border focus-visible:ring-2 focus-visible:outline-none"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-espresso relative aspect-[16/10] w-full overflow-hidden rounded-sm">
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

            <div className="text-ivory flex w-full items-center justify-between gap-4">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + images.length) % images.length
                  )
                }
                aria-label={previousLabel}
                className="border-ivory/30 text-ivory hover:bg-ivory/10 focus-visible:ring-gold inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border px-3 focus-visible:ring-2 focus-visible:outline-none"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <p className="text-ivory/90 text-center text-sm">
                {activeImage.caption || activeImage.alt}
              </p>

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % images.length)
                }
                aria-label={nextLabel}
                className="border-ivory/30 text-ivory hover:bg-ivory/10 focus-visible:ring-gold inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border px-3 focus-visible:ring-2 focus-visible:outline-none"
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

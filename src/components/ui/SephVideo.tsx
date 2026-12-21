"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { SephImage } from "./SephImage";

export interface SephVideoProps {
  src: string;
  poster: string;
  posterAlt: string;
  variant?: "player" | "hero";
  className?: string;
}

interface NetworkInfo {
  saveData?: boolean;
  effectiveType?: string;
}

function getHeroFallbackReason(): boolean {
  if (typeof window === "undefined") return false;
  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const nav = navigator as Navigator & { connection?: NetworkInfo };
  const saveData = nav.connection?.saveData === true;
  const eff = nav.connection?.effectiveType;
  const slowNet = eff === "slow-2g" || eff === "2g";
  return reducedMotion || saveData || slowNet;
}

/**
 * Accessible, low-bandwidth-friendly video component:
 * - "player": user-controlled, lazy-loaded (preload="none"), never autoplays with sound.
 * - "hero": muted, looped background video that falls back to a still <SephImage>
 *   when prefers-reduced-motion is enabled, Save-Data is active, or connection is 2G/slow-2G.
 */
export function SephVideo({
  src,
  poster,
  posterAlt,
  variant = "player",
  className,
}: SephVideoProps) {
  const useStillFallback = React.useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {};
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    getHeroFallbackReason,
    () => false
  );

  if (variant === "hero" && useStillFallback) {
    return (
      <div className={cn("relative h-full w-full overflow-hidden", className)}>
        <SephImage src={poster} alt={posterAlt} fill priority />
      </div>
    );
  }

  if (variant === "hero") {
    return (
      <video
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={posterAlt}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <video
      src={src}
      poster={poster}
      controls
      playsInline
      preload="none"
      aria-label={posterAlt}
      className={cn(
        "border-warm-ivory-border bg-dark-espresso w-full rounded-sm border",
        className
      )}
    />
  );
}

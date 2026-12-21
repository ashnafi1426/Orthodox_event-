import * as React from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/cn";

const WARM_IVORY_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxMiI+PHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjEyIiBmaWxsPSIjRUFBMENGIi8+PC9zdmc+";

export interface SephImageProps extends Omit<
  ImageProps,
  "alt" | "placeholder"
> {
  alt: string;
  focalX?: number;
  focalY?: number;
  disableBlur?: boolean;
}

/**
 * Editorial image wrapper around next/image with AVIF/WebP delivery,
 * warm-ivory blur placeholder, focal-point positioning, and mandatory alt text.
 */
export function SephImage({
  src,
  alt,
  focalX = 0.5,
  focalY = 0.5,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
  disableBlur = false,
  className,
  style,
  ...props
}: SephImageProps) {
  const transformedSrc =
    typeof src === "string" &&
    src.includes("res.cloudinary.com") &&
    src.includes("/upload/") &&
    !src.includes("f_auto")
      ? src.replace("/upload/", "/upload/f_auto,q_auto/")
      : src;

  return (
    <Image
      src={transformedSrc}
      alt={alt}
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      placeholder={disableBlur ? "empty" : "blur"}
      blurDataURL={disableBlur ? undefined : WARM_IVORY_BLUR_DATA_URL}
      className={cn("object-cover", className)}
      style={{
        objectPosition: `${Math.round(focalX * 100)}% ${Math.round(focalY * 100)}%`,
        ...style,
      }}
      {...props}
    />
  );
}

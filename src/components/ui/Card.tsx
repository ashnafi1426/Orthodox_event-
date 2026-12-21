import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  imageSrc?: string;
  imageAlt?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  footer?: React.ReactNode;
}

/**
 * Editorial image card for services, celebrations, and portfolio previews.
 */
export function Card({
  imageSrc,
  imageAlt = "",
  eyebrow,
  title,
  description,
  footer,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <article
      className={cn(
        "group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-sm border transition-shadow duration-200 hover:shadow-md",
        className
      )}
      {...props}
    >
      {imageSrc && (
        <div className="bg-warm-ivory-muted relative aspect-[4/3] w-full overflow-hidden">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        {eyebrow && (
          <p className="text-royal-wine mb-2 text-xs font-semibold tracking-[0.14em] uppercase">
            {eyebrow}
          </p>
        )}
        <h3 className="text-dark-espresso text-xl font-medium sm:text-2xl">
          {title}
        </h3>
        {description && (
          <p className="text-dark-espresso-muted mt-2.5 flex-1 text-sm sm:text-base">
            {description}
          </p>
        )}
        {children}
        {footer && (
          <div className="border-warm-ivory-muted mt-5 border-t pt-4">
            {footer}
          </div>
        )}
      </div>
    </article>
  );
}

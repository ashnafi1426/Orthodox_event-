import * as React from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "neutral" | "wine" | "gold";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral:
    "bg-warm-ivory-muted text-dark-espresso border border-warm-ivory-border",
  wine: "bg-royal-wine-tint text-royal-wine border border-royal-wine/20",
  gold: "bg-antique-gold text-dark-espresso border border-antique-gold-hover/30",
};

/**
 * Compact status or category label with WCAG AA-verified color pairs.
 */
export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2.5 py-1 text-xs font-medium tracking-wide",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

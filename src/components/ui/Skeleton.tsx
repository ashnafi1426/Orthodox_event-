import * as React from "react";
import { cn } from "@/lib/cn";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Subtle loading placeholder matching Warm Ivory surfaces.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("bg-warm-ivory-muted animate-pulse rounded-sm", className)}
      {...props}
    />
  );
}

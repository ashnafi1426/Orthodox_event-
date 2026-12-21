import * as React from "react";
import { cn } from "@/lib/cn";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-warm-ivory-border bg-warm-ivory-soft flex flex-col items-center justify-center rounded-sm border border-dashed px-6 py-12 text-center",
        className
      )}
    >
      <h3 className="text-dark-espresso text-xl font-medium">{title}</h3>
      <p className="text-dark-espresso-muted mt-2 max-w-md text-sm">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

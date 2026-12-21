import * as React from "react";
import { cn } from "@/lib/cn";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ hasError = false, className, children, ...props }, ref) {
    return (
      <select
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          "bg-warm-ivory-soft text-dark-espresso min-h-11 w-full rounded-sm border px-3.5 py-2.5 text-sm",
          "transition-colors duration-150",
          "focus-visible:outline-royal-wine focus-visible:outline-2 focus-visible:outline-offset-2",
          "disabled:bg-warm-ivory-muted disabled:cursor-not-allowed disabled:opacity-60",
          hasError
            ? "border-royal-wine"
            : "border-warm-ivory-border hover:border-dark-espresso-muted",
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);

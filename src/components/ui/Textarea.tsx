import * as React from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ hasError = false, rows = 4, className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={hasError || undefined}
        className={cn(
          "bg-warm-ivory-soft text-dark-espresso placeholder:text-dark-espresso-muted/70 min-h-24 w-full rounded-sm border px-3.5 py-2.5 text-sm",
          "transition-colors duration-150",
          "focus-visible:outline-royal-wine focus-visible:outline-2 focus-visible:outline-offset-2",
          "disabled:bg-warm-ivory-muted disabled:cursor-not-allowed disabled:opacity-60",
          hasError
            ? "border-royal-wine"
            : "border-warm-ivory-border hover:border-dark-espresso-muted",
          className
        )}
        {...props}
      />
    );
  }
);

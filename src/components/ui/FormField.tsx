import * as React from "react";
import { cn } from "@/lib/cn";

export interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: (fieldProps: {
    id: string;
    hasError: boolean;
    "aria-describedby"?: string;
  }) => React.ReactNode;
}

/**
 * Accessible form field wrapper linking label, hint, error message, and input via ARIA attributes.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  className,
  children,
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-dark-espresso text-sm font-medium">
        {label}
        {required && (
          <span aria-hidden="true" className="text-royal-wine ml-1">
            *
          </span>
        )}
      </label>
      {children({
        id,
        hasError: Boolean(error),
        "aria-describedby": describedBy,
      })}
      {hint && (
        <p id={hintId} className="text-dark-espresso-muted text-xs">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-royal-wine text-xs font-medium"
        >
          {error}
        </p>
      )}
    </div>
  );
}

import * as React from "react";
import { cn } from "@/lib/cn";

export interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
}

/**
 * Accessible checkbox with a >=44px touch target wrapper.
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox({ label, id, className, ...props }, ref) {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex min-h-11 cursor-pointer items-center gap-3 select-none",
          props.disabled && "cursor-not-allowed opacity-60",
          className
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          className="border-warm-ivory-border accent-royal-wine focus-visible:outline-royal-wine h-5 w-5 shrink-0 rounded-sm border focus-visible:outline-2 focus-visible:outline-offset-2"
          {...props}
        />
        <span className="text-dark-espresso text-sm">{label}</span>
      </label>
    );
  }
);

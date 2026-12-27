import * as React from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "gold" | "ghost";
export type ButtonSize = "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-wine text-ivory hover:bg-espresso active:bg-dark-espresso-hover border border-transparent shadow-[0_8px_20px_rgb(165_46_59/0.22)]",
  secondary:
    "bg-transparent text-espresso border border-espresso/55 hover:bg-espresso/5 active:bg-espresso/10",
  gold: "bg-gold text-espresso hover:bg-gold/90 border border-transparent shadow-xs",
  ghost:
    "bg-transparent text-espresso hover:bg-espresso/5 border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-12 px-7 py-3.5 text-base",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-sm font-semibold tracking-wide transition-colors duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine",
    "disabled:pointer-events-none disabled:opacity-50",
    "cursor-pointer",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
    className
  );
}

/**
 * Primary interactive button adhering to SEPHÉLIA brand tokens and >=44px touch targets.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      type = "button",
      className,
      children,
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonClasses({ variant, size, fullWidth, className })}
        {...props}
      >
        {children}
      </button>
    );
  }
);

"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface ToggleSwitchProps {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/**
 * Accessible toggle switch using SEPHÉLIA tokens:
 * - wine when On, espresso at 55% when Off, with explicit On/Off text label.
 */
export function ToggleSwitch({
  id,
  label,
  hint,
  checked,
  onChange,
  disabled = false,
}: ToggleSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="min-w-0">
        <label htmlFor={id} className="text-espresso block text-sm font-medium">
          {label}
        </label>
        {hint && <p className="text-espresso/70 mt-0.5 text-xs">{hint}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span
          className={cn(
            "text-xs font-semibold",
            checked ? "text-wine" : "text-espresso/70"
          )}
        >
          {checked ? "On" : "Off"}
        </span>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange(!checked)}
          className={cn(
            "focus-visible:outline-wine relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            checked ? "bg-wine" : "bg-espresso/55"
          )}
        >
          <span
            className={cn(
              "bg-ivory inline-block h-5 w-5 rounded-full shadow-xs transition-transform",
              checked ? "translate-x-5" : "translate-x-0"
            )}
          />
        </button>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { Check } from "lucide-react";
import type { AppLocale } from "@/modules/i18n/routing";
import { cn } from "@/lib/cn";

const LOCALE_LABELS: Array<{ code: AppLocale; label: string }> = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo" },
];

export interface LocaleTabsProps {
  activeLocale: AppLocale;
  onChange: (locale: AppLocale) => void;
  completeness: Record<AppLocale, boolean>;
  needsReview?: Partial<Record<AppLocale, boolean>>;
}

export function LocaleTabs({
  activeLocale,
  onChange,
  completeness,
  needsReview,
}: LocaleTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Content language tabs"
      className="border-espresso/15 flex flex-wrap gap-4 border-b"
    >
      {LOCALE_LABELS.map((loc) => {
        const isSelected = loc.code === activeLocale;
        const isComplete = completeness[loc.code];
        const isReview = Boolean(needsReview?.[loc.code]);
        return (
          <button
            key={loc.code}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(loc.code)}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center gap-2 border-b-2 px-2 pb-2.5 text-sm transition-colors",
              isSelected
                ? "border-wine text-wine font-semibold"
                : "text-espresso/75 hover:text-espresso border-transparent font-medium"
            )}
          >
            <span>{loc.label}</span>
            {isComplete ? (
              <span className="text-espresso inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                <Check
                  className="text-espresso h-3.5 w-3.5"
                  aria-hidden="true"
                />
                <span>Complete</span>
              </span>
            ) : isReview ? (
              <span className="border-orange text-espresso inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                Needs review
              </span>
            ) : (
              <span className="border-wine text-wine inline-flex items-center rounded-full border border-dashed px-2 py-0.5 text-[11px] font-semibold">
                Missing
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

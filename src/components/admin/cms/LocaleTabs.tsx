"use client";

import * as React from "react";
import type { AppLocale } from "@/modules/i18n/routing";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

const LOCALE_LABELS: Array<{ code: AppLocale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo" },
];

export interface LocaleTabsProps {
  activeLocale: AppLocale;
  onChange: (locale: AppLocale) => void;
  completeness: Record<AppLocale, boolean>;
}

export function LocaleTabs({
  activeLocale,
  onChange,
  completeness,
}: LocaleTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Content language tabs"
      className="border-warm-ivory-border flex flex-wrap gap-2 border-b pb-3"
    >
      {LOCALE_LABELS.map((loc) => {
        const isSelected = loc.code === activeLocale;
        const isComplete = completeness[loc.code];
        return (
          <button
            key={loc.code}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(loc.code)}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-3.5 text-sm font-medium transition-colors",
              isSelected
                ? "border-royal-wine bg-royal-wine text-warm-ivory"
                : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:bg-warm-ivory-muted"
            )}
          >
            <span>{loc.label}</span>
            <Badge variant={isComplete ? "gold" : "neutral"}>
              {isComplete ? "Complete" : "Missing"}
            </Badge>
          </button>
        );
      })}
    </div>
  );
}

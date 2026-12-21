"use client";

import * as React from "react";
import type { AppLocale } from "@/modules/i18n/routing";
import {
  getSampleInvitationData,
  type InvitationLayoutConfig,
} from "@/modules/invitations/layout";
import { InvitationRenderer } from "./InvitationRenderer";
import { cn } from "@/lib/cn";

const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "English",
  am: "አማርኛ",
  om: "Afaan Oromoo",
};

export interface InvitationTemplatePreviewSwitcherProps {
  initialLocale: AppLocale;
  supportedLocales: AppLocale[];
  categorySlug: string;
  layoutConfig: InvitationLayoutConfig;
  previewLanguageLabel: string;
}

export function InvitationTemplatePreviewSwitcher({
  initialLocale,
  supportedLocales,
  categorySlug,
  layoutConfig,
  previewLanguageLabel,
}: InvitationTemplatePreviewSwitcherProps) {
  const defaultLoc = supportedLocales.includes(initialLocale)
    ? initialLocale
    : (supportedLocales[0] ?? "en");

  const [previewLocale, setPreviewLocale] =
    React.useState<AppLocale>(defaultLoc);

  const sampleData = React.useMemo(
    () => getSampleInvitationData(previewLocale, categorySlug),
    [previewLocale, categorySlug]
  );

  return (
    <div className="space-y-4">
      <div className="border-warm-ivory-border bg-warm-ivory-soft flex flex-wrap items-center justify-between gap-3 rounded-sm border px-4 py-3">
        <span className="text-dark-espresso-muted text-xs font-semibold tracking-wider uppercase">
          {previewLanguageLabel}
        </span>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={previewLanguageLabel}
        >
          {supportedLocales.map((loc) => {
            const active = loc === previewLocale;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => setPreviewLocale(loc)}
                aria-pressed={active}
                className={cn(
                  "min-h-11 rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors",
                  active
                    ? "border-royal-wine bg-royal-wine text-warm-ivory"
                    : "border-warm-ivory-border bg-warm-ivory text-dark-espresso hover:border-royal-wine"
                )}
              >
                {LOCALE_LABELS[loc]}
              </button>
            );
          })}
        </div>
      </div>

      <InvitationRenderer
        locale={previewLocale}
        layoutConfig={layoutConfig}
        data={sampleData}
      />
    </div>
  );
}

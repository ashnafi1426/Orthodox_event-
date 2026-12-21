"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/modules/i18n/navigation";
import type { AppLocale } from "@/modules/i18n/routing";
import { cn } from "@/lib/cn";

const localeOptions: Array<{ code: AppLocale; short: string; label: string }> =
  [
    { code: "en", short: "EN", label: "EN" },
    { code: "am", short: "አማ", label: "አማርኛ" },
    { code: "om", short: "OM", label: "Afaan Oromoo" },
  ];

export interface LanguageSwitcherProps {
  className?: string;
  variant?: "pills" | "dropdown";
}

function persistLocaleCookie(nextLocale: AppLocale) {
  document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
}

function LanguageSwitcherInner({
  className,
  variant = "pills",
}: LanguageSwitcherProps) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations("common");
  const [announcement, setAnnouncement] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  const handleSelect = (nextLocale: AppLocale, label: string) => {
    setOpen(false);
    if (nextLocale === locale) return;

    persistLocaleCookie(nextLocale);
    setAnnouncement(t("languageChanged", { language: label }));

    const query = searchParams.toString();
    const target = query ? `${pathname}?${query}` : pathname;
    router.replace(target, { locale: nextLocale });
  };

  if (variant === "dropdown") {
    const activeOpt =
      localeOptions.find((o) => o.code === locale) ?? localeOptions[0]!;

    return (
      <div
        ref={containerRef}
        role="group"
        aria-label={t("languageSwitcher")}
        className={cn("relative inline-flex items-center", className)}
      >
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine/40 hover:bg-warm-ivory-muted hover:text-royal-wine inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors"
        >
          <Globe className="text-royal-wine h-4 w-4" aria-hidden="true" />
          <span>{activeOpt.short}</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
        </button>

        {open && (
          <div
            role="menu"
            className="border-antique-gold/60 bg-warm-ivory absolute top-full right-0 z-50 mt-1 min-w-[150px] rounded-sm border p-1 shadow-md"
          >
            {localeOptions.map((option) => {
              const isActive = option.code === locale;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect(option.code, option.label)}
                  lang={option.code}
                  className={cn(
                    "flex min-h-11 w-full cursor-pointer items-center justify-between rounded-sm px-3 text-left text-xs font-medium transition-colors",
                    isActive
                      ? "bg-royal-wine text-warm-ivory"
                      : "text-dark-espresso hover:bg-warm-ivory-muted"
                  )}
                >
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("languageSwitcher")}
      className={cn(
        "border-warm-ivory-border bg-warm-ivory-soft inline-flex items-center gap-1 rounded-full border p-1",
        className
      )}
    >
      {localeOptions.map((option) => {
        const isActive = option.code === locale;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => handleSelect(option.code, option.label)}
            aria-pressed={isActive}
            lang={option.code}
            className={cn(
              "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
              isActive
                ? "bg-royal-wine text-warm-ivory shadow-xs"
                : "text-dark-espresso hover:bg-warm-ivory-muted"
            )}
          >
            {option.label}
          </button>
        );
      })}
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

export function LanguageSwitcher({
  className,
  variant = "pills",
}: LanguageSwitcherProps) {
  return (
    <React.Suspense
      fallback={
        <div
          className={cn("inline-flex min-h-11 items-center gap-1", className)}
          aria-hidden="true"
        />
      }
    >
      <LanguageSwitcherInner className={className} variant={variant} />
    </React.Suspense>
  );
}

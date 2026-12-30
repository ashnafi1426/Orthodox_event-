import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export type KpiAccent = "wine" | "emerald" | "indigo" | "amber";

const ACCENT_CLASSES: Record<KpiAccent, { value: string; iconBox: string }> = {
  wine: {
    value: "text-espresso dark:text-white",
    iconBox: "bg-wine/10 text-wine dark:bg-rose-950/60 dark:text-rose-300",
  },
  emerald: {
    value: "text-espresso dark:text-white",
    iconBox:
      "bg-gold/15 text-espresso dark:bg-amber-950/60 dark:text-amber-300",
  },
  indigo: {
    value: "text-espresso dark:text-white",
    iconBox:
      "bg-espresso/10 text-espresso dark:bg-slate-700 dark:text-slate-200",
  },
  amber: {
    value: "text-espresso dark:text-white",
    iconBox:
      "bg-orange/15 text-espresso dark:bg-orange-950/60 dark:text-orange-300",
  },
};

export function RoleDashboardHeaderCard({
  title,
  roleBadge,
  subtitle,
  actions,
}: {
  title: string;
  roleBadge: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className="border-warm-ivory-border bg-warm-ivory-card rounded-2xl border p-5 shadow-xs sm:p-6 dark:border-slate-700/80 dark:bg-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-dark-espresso text-2xl font-bold tracking-tight sm:text-[26px] dark:text-white">
              {title}
            </h1>
            <span className="border-antique-gold/50 bg-antique-gold-tint text-dark-espresso inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
              SEPHÉLIA
            </span>
            <span className="bg-royal-wine-tint text-royal-wine inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold dark:bg-rose-950/50 dark:text-rose-300">
              {roleBadge}
            </span>
          </div>
          <p className="text-dark-espresso-muted text-sm dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
        )}
      </div>
    </section>
  );
}

export function RoleKpiCard({
  label,
  value,
  hint,
  href,
  accent,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint: string;
  href: string;
  accent: KpiAccent;
  icon: React.ComponentType<{ className?: string }>;
}) {
  const styles = ACCENT_CLASSES[accent];
  return (
    <Link
      href={href}
      className="group border-warm-ivory-border bg-warm-ivory-card flex items-start justify-between gap-3 rounded-2xl border p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/80 dark:bg-slate-800"
    >
      <div className="min-w-0">
        <p className="text-dark-espresso-muted text-[11px] font-semibold tracking-[0.05em] uppercase dark:text-slate-400">
          {label}
        </p>
        <p
          className={cn(
            "mt-2 text-[28px] leading-none font-bold tracking-tight sm:text-[32px]",
            styles.value
          )}
        >
          {value}
        </p>
        <p className="text-dark-espresso-muted mt-2.5 truncate text-xs dark:text-slate-400">
          {hint}
        </p>
      </div>
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
          styles.iconBox
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    </Link>
  );
}

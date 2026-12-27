"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  MoreVertical,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type RowActionIcon =
  | "view"
  | "edit"
  | "delete"
  | "external"
  | "power"
  | "up"
  | "down";

export interface RowActionItem {
  label: string;
  icon?: RowActionIcon;
  href?: string;
  target?: string;
  onClick?: () => void;
  tone?: "default" | "danger" | "warning" | "primary";
  disabled?: boolean;
}

function renderIcon(icon?: RowActionIcon) {
  switch (icon) {
    case "view":
      return <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case "edit":
      return <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case "delete":
      return <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case "external":
      return (
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      );
    case "power":
      return <Power className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case "up":
      return <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case "down":
      return <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    default:
      return null;
  }
}

export function RowActionMenu({
  label = "Row actions",
  items,
}: {
  label?: string;
  items: RowActionItem[];
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative inline-flex justify-end"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
          open && "bg-slate-100 text-slate-900 dark:bg-slate-700"
        )}
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-9 right-0 z-30 min-w-[168px] rounded-xl border border-slate-200/80 bg-white p-1.5 text-left shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          {items.map((item, idx) => {
            const toneClass =
              item.tone === "danger"
                ? "text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                : item.tone === "warning"
                  ? "text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
                  : item.tone === "primary"
                    ? "text-royal-wine hover:bg-wine/5 dark:text-rose-300"
                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800";

            const baseClass = cn(
              "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors disabled:opacity-50",
              toneClass
            );

            if (item.href) {
              return (
                <Link
                  key={`${item.label}-${idx}`}
                  role="menuitem"
                  href={item.href}
                  target={item.target}
                  rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
                  onClick={() => setOpen(false)}
                  className={baseClass}
                >
                  {renderIcon(item.icon)}
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className={baseClass}
              >
                {renderIcon(item.icon)}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

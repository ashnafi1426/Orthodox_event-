"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronDown, Globe, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { LanguageSwitcher } from "./LanguageSwitcher";

export interface NavItem {
  key: string;
  href: string;
  label: string;
}

export interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
  consultationLabel: string;
  closeMenuLabel: string;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const CELEBRATION_KEYS = new Set(["weddings", "celebrations"]);
const MORE_KEYS = new Set(["invitations", "resources", "contact"]);

/**
 * Accessible mobile navigation drawer with focus trap and Escape-to-close.
 */
export function MobileMenu({
  open,
  onClose,
  navItems,
  consultationLabel,
  closeMenuLabel,
  triggerRef,
}: MobileMenuProps) {
  const tNav = useTranslations("nav");
  const pathname = usePathname();
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus();
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        triggerRef?.current?.focus();
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  const isGrouped = navItems.length >= 6;
  const topItems = isGrouped
    ? navItems.filter(
        (i) => !CELEBRATION_KEYS.has(i.key) && !MORE_KEYS.has(i.key)
      )
    : navItems;
  const celebrationItems = isGrouped
    ? navItems.filter((i) => CELEBRATION_KEYS.has(i.key))
    : [];
  const moreItems = isGrouped
    ? navItems.filter((i) => MORE_KEYS.has(i.key))
    : [];

  const renderLink = (item: NavItem, indented = false) => {
    const isActive =
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
    return (
      <Link
        key={item.key}
        href={item.href}
        prefetch={true}
        onClick={onClose}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "focus-visible:ring-gold flex items-center gap-2.5 px-3 font-sans antialiased transition-colors focus-visible:ring-2 focus-visible:outline-none",
          indented
            ? "min-h-10 pl-6 text-[14px] font-normal"
            : "min-h-12 text-[15px] font-medium",
          isActive
            ? "border-l-gold bg-ivory/10 text-ivory border-l-[3px] font-semibold"
            : "text-ivory hover:bg-ivory/10 hover:text-gold"
        )}
      >
        {indented && (
          <span aria-hidden="true" className="text-gold">
            •
          </span>
        )}
        <span>{item.label}</span>
      </Link>
    );
  };

  const content = (
    <div
      className="bg-espresso/60 fixed inset-0 z-50 flex h-dvh w-screen justify-end backdrop-blur-xs min-[1200px]:hidden"
      onClick={() => {
        onClose();
        triggerRef?.current?.focus();
      }}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={closeMenuLabel}
        onClick={(e) => e.stopPropagation()}
        className="bg-espresso text-ivory flex h-dvh w-full max-w-sm flex-col overflow-y-auto p-6 shadow-2xl"
      >
        <div className="border-ivory/15 mb-5 flex items-center justify-between border-b pb-4">
          <div className="leading-tight">
            <span className="font-heading text-ivory block text-lg font-semibold tracking-[0.18em] uppercase">
              SEPHÉLIA
            </span>
            <span className="text-gold block text-xs">ሴፌሊያ</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => {
              onClose();
              triggerRef?.current?.focus();
            }}
            aria-label={closeMenuLabel}
            className="text-ivory hover:bg-ivory/10 focus-visible:ring-gold inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile Navigation" className="flex-1">
          {!isGrouped ? (
            <ul className="divide-ivory/15 divide-y">
              {topItems.map((item) => (
                <li key={item.key}>{renderLink(item)}</li>
              ))}
            </ul>
          ) : (
            <ul className="divide-ivory/15 divide-y">
              {topItems
                .filter((i) => i.key !== "portfolio")
                .map((item) => (
                  <li key={item.key}>{renderLink(item)}</li>
                ))}

              {celebrationItems.length > 0 && (
                <li className="py-1.5">
                  <p className="text-gold flex min-h-10 items-center gap-1.5 px-3 text-sm font-medium">
                    <span>{tNav("celebrations")}</span>
                    <ChevronDown
                      className="h-3.5 w-3.5 opacity-80"
                      aria-hidden="true"
                    />
                  </p>
                  <ul className="space-y-0.5">
                    {celebrationItems.map((sub) => (
                      <li key={sub.key}>{renderLink(sub, true)}</li>
                    ))}
                  </ul>
                </li>
              )}

              {topItems
                .filter((i) => i.key === "portfolio")
                .map((item) => (
                  <li key={item.key}>{renderLink(item)}</li>
                ))}

              {moreItems.length > 0 && (
                <li className="py-1.5">
                  <p className="text-gold flex min-h-10 items-center gap-1.5 px-3 text-sm font-medium">
                    <span>{tNav("more")}</span>
                    <ChevronDown
                      className="h-3.5 w-3.5 opacity-80"
                      aria-hidden="true"
                    />
                  </p>
                  <ul className="space-y-0.5">
                    {moreItems.map((sub) => (
                      <li key={sub.key}>{renderLink(sub, true)}</li>
                    ))}
                  </ul>
                </li>
              )}
            </ul>
          )}
        </nav>

        <div className="border-ivory/15 mt-6 space-y-4 border-t pt-5">
          <div className="flex items-center gap-2.5">
            <Globe className="text-gold h-4 w-4 shrink-0" aria-hidden="true" />
            <LanguageSwitcher
              variant="pills"
              tone="dark"
              className="flex-1 justify-between"
            />
          </div>
          <Link
            href="/contact#consultation"
            onClick={onClose}
            className={buttonClasses({
              variant: "primary",
              fullWidth: true,
              className:
                "bg-wine text-ivory focus-visible:outline-ivory gap-2 rounded-md",
            })}
          >
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{consultationLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(content, document.body);
  }
  return content;
}

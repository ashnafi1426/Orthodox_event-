"use client";

import * as React from "react";
import { Calendar, ChevronDown, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu, type NavItem } from "./MobileMenu";

type DropdownKey = "celebrations" | "more" | null;

export function Header() {
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [dropdownState, setDropdownState] = React.useState<{
    key: DropdownKey;
    path: string;
  }>({ key: null, path: pathname });
  const openDropdown =
    dropdownState.path === pathname ? dropdownState.key : null;
  const setOpenDropdown = React.useCallback(
    (next: DropdownKey | ((prev: DropdownKey) => DropdownKey)) => {
      setDropdownState((prev) => {
        const current = prev.path === pathname ? prev.key : null;
        const resolved = typeof next === "function" ? next(current) : next;
        return { key: resolved, path: pathname };
      });
    },
    [pathname]
  );
  const menuTriggerRef = React.useRef<HTMLButtonElement>(null);
  const navRef = React.useRef<HTMLElement>(null);

  const navItems: NavItem[] = [
    { key: "home", href: "/", label: tNav("home") },
    { key: "about", href: "/about", label: tNav("about") },
    { key: "services", href: "/services", label: tNav("services") },
    { key: "weddings", href: "/weddings", label: tNav("weddings") },
    {
      key: "celebrations",
      href: "/orthodox-celebrations",
      label: tNav("celebrations"),
    },
    { key: "portfolio", href: "/portfolio", label: tNav("portfolio") },
    { key: "invitations", href: "/invitations", label: tNav("invitations") },
    { key: "resources", href: "/resources", label: tNav("resources") },
    { key: "contact", href: "/contact", label: tNav("contact") },
  ];

  const celebrationSubItems: NavItem[] = [
    { key: "weddings", href: "/weddings", label: tNav("weddings") },
    {
      key: "celebrations",
      href: "/orthodox-celebrations",
      label: tNav("celebrations"),
    },
  ];

  const moreSubItems: NavItem[] = [
    { key: "invitations", href: "/invitations", label: tNav("invitations") },
    { key: "resources", href: "/resources", label: tNav("resources") },
    { key: "contact", href: "/contact", label: tNav("contact") },
  ];

  React.useEffect(() => {
    if (!openDropdown) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, [openDropdown, setOpenDropdown]);

  const isCelebrationsActive =
    pathname.startsWith("/weddings") ||
    pathname.startsWith("/orthodox-celebrations");
  const isMoreActive =
    pathname.startsWith("/invitations") ||
    pathname.startsWith("/resources") ||
    pathname.startsWith("/contact");

  return (
    <header className="border-warm-ivory-border bg-warm-ivory sticky top-0 z-40 border-b shadow-xs">
      <a
        href="#main-content"
        className="focus:bg-royal-wine focus:text-warm-ivory sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:px-4 focus:py-2 focus:text-sm"
      >
        {tCommon("skipToContent")}
      </a>

      <Container size="wide">
        <div className="flex min-h-18 items-center justify-between gap-4 py-2">
          <BrandLogo tone="dark" className="shrink-0" />

          {/* Spacious Single-Row Desktop Navigation */}
          <nav
            ref={navRef}
            aria-label="Primary Navigation"
            className="hidden items-center gap-5 lg:flex xl:gap-7"
          >
            {[
              { key: "home", href: "/", label: tNav("home") },
              { key: "about", href: "/about", label: tNav("about") },
              { key: "services", href: "/services", label: tNav("services") },
            ].map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center border-b-2 text-[13px] font-medium whitespace-nowrap transition-colors",
                    isActive
                      ? "border-royal-wine text-royal-wine font-semibold"
                      : "text-dark-espresso hover:text-royal-wine border-transparent"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Celebrations Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === "celebrations"}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === "celebrations" ? null : "celebrations"
                  )
                }
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center gap-1 border-b-2 text-[13px] font-medium whitespace-nowrap transition-colors",
                  isCelebrationsActive
                    ? "border-royal-wine text-royal-wine font-semibold"
                    : "text-dark-espresso hover:text-royal-wine border-transparent"
                )}
              >
                <span>Celebrations</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-150",
                    openDropdown === "celebrations" && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>

              {openDropdown === "celebrations" && (
                <div
                  role="menu"
                  className="border-warm-ivory-border bg-warm-ivory absolute top-full left-0 z-50 mt-1 min-w-[210px] rounded-lg border p-1.5 shadow-lg"
                >
                  {celebrationSubItems.map((sub) => {
                    const subActive = pathname.startsWith(sub.href);
                    return (
                      <Link
                        key={sub.key}
                        href={sub.href}
                        role="menuitem"
                        onClick={() => setOpenDropdown(null)}
                        className={cn(
                          "flex min-h-11 items-center rounded-md px-3 text-[13px] font-medium transition-colors",
                          subActive
                            ? "bg-royal-wine text-warm-ivory"
                            : "text-dark-espresso hover:bg-warm-ivory-muted hover:text-royal-wine"
                        )}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Portfolio */}
            <Link
              href="/portfolio"
              aria-current={
                pathname.startsWith("/portfolio") ? "page" : undefined
              }
              className={cn(
                "inline-flex min-h-11 items-center border-b-2 text-[13px] font-medium whitespace-nowrap transition-colors",
                pathname.startsWith("/portfolio")
                  ? "border-royal-wine text-royal-wine font-semibold"
                  : "text-dark-espresso hover:text-royal-wine border-transparent"
              )}
            >
              {tNav("portfolio")}
            </Link>

            {/* More Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === "more"}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === "more" ? null : "more"))
                }
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center gap-1 border-b-2 text-[13px] font-medium whitespace-nowrap transition-colors",
                  isMoreActive
                    ? "border-royal-wine text-royal-wine font-semibold"
                    : "text-dark-espresso hover:text-royal-wine border-transparent"
                )}
              >
                <span>More</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-150",
                    openDropdown === "more" && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>

              {openDropdown === "more" && (
                <div
                  role="menu"
                  className="border-warm-ivory-border bg-warm-ivory absolute top-full left-0 z-50 mt-1 min-w-[210px] rounded-lg border p-1.5 shadow-lg"
                >
                  {moreSubItems.map((sub) => {
                    const subActive = pathname.startsWith(sub.href);
                    return (
                      <Link
                        key={sub.key}
                        href={sub.href}
                        role="menuitem"
                        onClick={() => setOpenDropdown(null)}
                        className={cn(
                          "flex min-h-11 items-center rounded-md px-3 text-[13px] font-medium transition-colors",
                          subActive
                            ? "bg-royal-wine text-warm-ivory"
                            : "text-dark-espresso hover:bg-warm-ivory-muted hover:text-royal-wine"
                        )}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right: Language Dropdown + Request a Consultation */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <LanguageSwitcher variant="dropdown" />
            <Link
              href="/contact#consultation"
              className={buttonClasses({
                variant: "primary",
                size: "md",
                className:
                  "gap-2 rounded-md px-5 text-xs font-medium whitespace-nowrap shadow-xs",
              })}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tCommon("requestConsultation")}</span>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <Link
              href="/contact#consultation"
              className={buttonClasses({
                variant: "primary",
                size: "md",
                className:
                  "min-h-11 gap-1 rounded-md px-2.5 text-[10.5px] font-medium whitespace-nowrap shadow-xs min-[390px]:gap-1.5 min-[390px]:px-3 min-[390px]:text-[11px]",
              })}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tCommon("requestConsultation")}</span>
            </Link>

            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={tCommon("openMenu")}
              aria-expanded={mobileOpen}
              className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border"
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </Container>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={navItems}
        consultationLabel={tCommon("requestConsultation")}
        closeMenuLabel={tCommon("closeMenu")}
        triggerRef={menuTriggerRef}
      />
    </header>
  );
}

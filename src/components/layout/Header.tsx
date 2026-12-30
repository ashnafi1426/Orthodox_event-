"use client";

import * as React from "react";
import { ChevronDown, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu, type NavItem } from "./MobileMenu";
import { TrackedLink } from "./TrackedLink";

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
  const compactNavRef = React.useRef<HTMLElement>(null);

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
    { key: "resources", href: "/resources", label: tNav("resources") },
    { key: "contact", href: "/contact", label: tNav("contact") },
  ];

  React.useEffect(() => {
    if (!openDropdown) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        compactNavRef.current &&
        !compactNavRef.current.contains(e.target as Node)
      ) {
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
    pathname.startsWith("/resources") || pathname.startsWith("/contact");

  const linkClass = (active: boolean) =>
    cn(
      "focus-visible:outline-wine inline-flex min-h-11 items-center border-b-2 px-0.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
      active
        ? "border-wine text-wine font-semibold"
        : "text-espresso hover:text-wine border-transparent"
    );

  return (
    <header className="from-ivory to-ivory/85 sticky top-0 z-40 bg-gradient-to-r from-50% shadow-[0_4px_24px_rgb(51_34_31/0.1)] backdrop-blur-md sm:from-25%">
      <a
        href="#main-content"
        className="focus:bg-wine focus:text-ivory sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:px-4 focus:py-2 focus:text-sm"
      >
        {tCommon("skipToContent")}
      </a>

      <div className="mx-auto flex h-[var(--header-h)] w-full max-w-[1760px] items-center justify-between gap-3 px-4 min-[1400px]:px-12 sm:px-6">
        <BrandLogo tone="dark" className="shrink-0" />

        {/* 1600px and wider: all 9 menu items on one line */}
        <nav
          aria-label="Primary Navigation"
          className="hidden flex-1 items-center justify-end gap-4 pr-3 min-[1600px]:flex min-[1760px]:gap-5"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                prefetch={true}
                aria-current={isActive ? "page" : undefined}
                className={linkClass(isActive)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 1200px to 1599px: group Weddings + Orthodox Celebrations under Celebrations, and Resources + Contact Us under More */}
        <nav
          ref={compactNavRef}
          aria-label="Primary Navigation"
          className="hidden flex-1 items-center justify-end gap-2.5 min-[1200px]:flex min-[1400px]:gap-6 min-[1400px]:pr-4 min-[1600px]:hidden"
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
                prefetch={true}
                aria-current={isActive ? "page" : undefined}
                className={linkClass(isActive)}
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
                linkClass(isCelebrationsActive),
                "cursor-pointer gap-1"
              )}
            >
              <span>{tNav("celebrations")}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                  openDropdown === "celebrations" && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            {openDropdown === "celebrations" && (
              <div
                role="menu"
                className="border-espresso/12 bg-ivory absolute top-full left-0 z-50 mt-1 min-w-[220px] rounded-lg border p-1.5 shadow-lg"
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
                        "focus-visible:outline-wine flex min-h-11 items-center rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                        subActive
                          ? "bg-wine text-ivory"
                          : "text-espresso hover:bg-espresso/5 hover:text-wine"
                      )}
                    >
                      {sub.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/portfolio"
            aria-current={
              pathname.startsWith("/portfolio") ? "page" : undefined
            }
            className={linkClass(pathname.startsWith("/portfolio"))}
          >
            {tNav("portfolio")}
          </Link>

          <Link
            href="/invitations"
            aria-current={
              pathname.startsWith("/invitations") ? "page" : undefined
            }
            className={linkClass(pathname.startsWith("/invitations"))}
          >
            {tNav("invitations")}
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
              className={cn(linkClass(isMoreActive), "cursor-pointer gap-1")}
            >
              <span>{tNav("more")}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                  openDropdown === "more" && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            {openDropdown === "more" && (
              <div
                role="menu"
                className="border-espresso/12 bg-ivory absolute top-full right-0 z-50 mt-1 min-w-[200px] rounded-lg border p-1.5 shadow-lg"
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
                        "focus-visible:outline-wine flex min-h-11 items-center rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                        subActive
                          ? "bg-wine text-ivory"
                          : "text-espresso hover:bg-espresso/5 hover:text-wine"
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

        {/* Desktop Right (1200px+): Language Dropdown + Request a Consultation */}
        <div className="hidden shrink-0 items-center gap-2.5 min-[1200px]:flex">
          <LanguageSwitcher variant="dropdown" />
          <TrackedLink
            event="cta_click"
            placement="header"
            href="/contact#consultation"
            className={buttonClasses({
              variant: "secondary",
              size: "md",
              className:
                "border-espresso/70 hover:border-wine hover:bg-wine hover:text-ivory rounded-[10px] border-2 px-3 text-xs whitespace-nowrap min-[1400px]:px-5",
            })}
          >
            <span>{tCommon("requestConsultation")}</span>
          </TrackedLink>
        </div>

        {/* Below 1200px: Logo and Menu Icon Only */}
        <div className="flex shrink-0 items-center min-[1200px]:hidden">
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={tCommon("openMenu")}
            aria-expanded={mobileOpen}
            className="border-espresso/55 text-espresso hover:bg-espresso/5 focus-visible:outline-wine inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>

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

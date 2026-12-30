"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  Languages,
  LayoutDashboard,
  LogOut,
  MailOpen,
  Maximize2,
  Menu,
  MessageSquareQuote,
  Minimize2,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Rocket,
  Search,
  Settings,
  Shield,
  Sun,
  TrendingUp,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { AdminRole } from "@/generated/prisma/client";
import { can, type AdminResource } from "@/modules/auth/permissions";
import {
  deriveReadResourcesFromPermissions,
  deriveUpdateResourcesFromPermissions,
} from "@/modules/auth/permission-helpers";
import { useAdminAuth } from "./AdminAuthContext";
import { useAdminI18n, type AdminLocale } from "./AdminI18nContext";
import { signOutAction } from "@/modules/auth/actions";
import { cn } from "@/lib/cn";

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
}

interface NavItem {
  label: string;
  i18nKey: string;
  href: string;
  resource: AdminResource;
  section?: "menu" | "access" | "content" | "system";
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_DISPLAY: Record<AdminRole, { title: string; short: string }> = {
  SUPER_ADMIN: {
    title: "Super Administrator",
    short: "Super Admin",
  },
  CONTENT_ADMIN: {
    title: "Content Administrator",
    short: "Content Admin",
  },
  PORTFOLIO_MANAGER: {
    title: "Portfolio Manager",
    short: "Portfolio Mgr",
  },
  INQUIRY_MANAGER: {
    title: "Inquiry Manager",
    short: "Inquiry Mgr",
  },
};

export const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    i18nKey: "nav.dashboard",
    href: "/admin",
    resource: "dashboard",
    section: "menu",
    icon: LayoutDashboard,
  },
  {
    label: "Pages",
    i18nKey: "nav.pages",
    href: "/admin/pages",
    resource: "pages",
    section: "content",
    icon: FileText,
  },
  {
    label: "Services",
    i18nKey: "nav.services",
    href: "/admin/services",
    resource: "services",
    section: "content",
    icon: Briefcase,
  },
  {
    label: "Portfolio",
    i18nKey: "nav.portfolio",
    href: "/admin/portfolio",
    resource: "portfolio",
    section: "content",
    icon: FolderKanban,
  },
  {
    label: "Gallery",
    i18nKey: "nav.gallery",
    href: "/admin/gallery",
    resource: "gallery",
    section: "content",
    icon: ImageIcon,
  },
  {
    label: "Invitations",
    i18nKey: "nav.invitations",
    href: "/admin/invitations",
    resource: "invitations",
    section: "content",
    icon: MailOpen,
  },
  {
    label: "Blog / Resources",
    i18nKey: "nav.blog",
    href: "/admin/blog",
    resource: "blog",
    section: "content",
    icon: BookOpen,
  },
  {
    label: "Inquiries",
    i18nKey: "nav.inquiries",
    href: "/admin/inquiries",
    resource: "inquiries",
    section: "content",
    icon: Inbox,
  },
  {
    label: "Testimonials",
    i18nKey: "nav.testimonials",
    href: "/admin/testimonials",
    resource: "testimonials",
    section: "content",
    icon: MessageSquareQuote,
  },
  {
    label: "Team",
    i18nKey: "nav.team",
    href: "/admin/team",
    resource: "pages",
    section: "content",
    icon: UserRound,
  },
  {
    label: "Languages",
    i18nKey: "nav.languages",
    href: "/admin/languages",
    resource: "languages",
    section: "content",
    icon: Languages,
  },
  {
    label: "SEO",
    i18nKey: "nav.seo",
    href: "/admin/seo",
    resource: "seo",
    section: "content",
    icon: TrendingUp,
  },
  {
    label: "Import Content",
    i18nKey: "nav.import",
    href: "/admin/import",
    resource: "pages",
    section: "content",
    icon: Upload,
  },
  {
    label: "Users & Roles",
    i18nKey: "nav.users",
    href: "/admin/users",
    resource: "users",
    section: "access",
    icon: Users,
  },
  {
    label: "Role Management",
    i18nKey: "nav.roles",
    href: "/admin/roles",
    resource: "users",
    section: "access",
    icon: Shield,
  },
  {
    label: "Permissions",
    i18nKey: "nav.permissions",
    href: "/admin/permissions",
    resource: "users",
    section: "access",
    icon: KeyRound,
  },
  {
    label: "Settings",
    i18nKey: "nav.settings",
    href: "/admin/settings",
    resource: "settings",
    section: "system",
    icon: Settings,
  },
  {
    label: "Launch Check",
    i18nKey: "nav.launchReadiness",
    href: "/admin/launch-readiness",
    resource: "settings",
    section: "system",
    icon: Rocket,
  },
  {
    label: "Audit Log",
    i18nKey: "nav.audit",
    href: "/admin/audit",
    resource: "audit",
    section: "system",
    icon: ScrollText,
  },
];

export function getSidebarNavForResources(allowedResources: AdminResource[]) {
  const allowedSet = new Set(allowedResources);
  return ADMIN_NAV_ITEMS.filter((item) => allowedSet.has(item.resource));
}

export interface AdminShellProps {
  user: AdminUserSummary;
  allowedReadResources?: AdminResource[];
  allowedUpdateResources?: AdminResource[];
  newInquiriesCount?: number;
  children: React.ReactNode;
}

export function AdminShell({
  user,
  allowedReadResources,
  allowedUpdateResources,
  newInquiriesCount = 0,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const adminAuth = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [menuQuery, setMenuQuery] = React.useState("");
  const [headerQuery, setHeaderQuery] = React.useState("");
  const [langMenuOpen, setLangMenuOpen] = React.useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const { locale, setLocale, t } = useAdminI18n();
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const darkMode = React.useSyncExternalStore(
    (cb) => {
      window.addEventListener("sephelia-admin-theme-change", cb);
      window.addEventListener("storage", cb);
      return () => {
        window.removeEventListener("sephelia-admin-theme-change", cb);
        window.removeEventListener("storage", cb);
      };
    },
    () => {
      try {
        return window.localStorage.getItem("sephelia_admin_theme") === "dark";
      } catch {
        return false;
      }
    },
    () => false
  );

  const toggleDarkMode = () => {
    try {
      window.localStorage.setItem(
        "sephelia_admin_theme",
        darkMode ? "light" : "dark"
      );
      window.dispatchEvent(new Event("sephelia-admin-theme-change"));
    } catch {
      // ignore storage errors
    }
  };

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
      setIsFullscreen(false);
    }
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const effectiveReadResources = adminAuth.user
    ? deriveReadResourcesFromPermissions(adminAuth.permissions)
    : allowedReadResources;
  const effectiveUpdateResources = adminAuth.user
    ? deriveUpdateResourcesFromPermissions(adminAuth.permissions)
    : allowedUpdateResources;

  const visibleNav = effectiveReadResources
    ? getSidebarNavForResources(effectiveReadResources)
    : ADMIN_NAV_ITEMS.filter((item) => can(user, "read", item.resource));

  const q = menuQuery.trim().toLowerCase();
  const filteredNav = q
    ? visibleNav.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          t(item.i18nKey, item.label).toLowerCase().includes(q)
      )
    : visibleNav;

  const menuNav = filteredNav.filter((item) => item.section === "menu");
  const accessNav = filteredNav.filter((item) => item.section === "access");
  const contentNav = filteredNav.filter((item) => item.section === "content");
  const systemNav = filteredNav.filter((item) => item.section === "system");
  const roleInfo = {
    title: t(`role.${user.role}.title`, ROLE_DISPLAY[user.role].title),
    short: t(`role.${user.role}.short`, ROLE_DISPLAY[user.role].short),
  };

  const activeNavItem = visibleNav.find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(item.href)
  );
  const pageTitle = activeNavItem
    ? t(activeNavItem.i18nKey, activeNavItem.label)
    : t("shell.adminConsole", "Admin Console");

  const userInitial = (user.name?.trim()[0] || "S").toUpperCase();

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = headerQuery.trim().toLowerCase();
    if (!term) return;
    const match = visibleNav.find(
      (item) =>
        item.label.toLowerCase().includes(term) ||
        t(item.i18nKey, item.label).toLowerCase().includes(term)
    );
    if (match) {
      router.push(match.href);
      setHeaderQuery("");
    }
  };

  const renderNavLink = (item: NavItem) => {
    const Icon = item.icon;
    const isActive =
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href);
    const canUpdateResource = effectiveUpdateResources
      ? effectiveUpdateResources.includes(item.resource)
      : can(user, "update", item.resource);
    const isViewOnly =
      item.resource !== "dashboard" &&
      item.resource !== "audit" &&
      !canUpdateResource;

    const translatedLabel = t(item.i18nKey, item.label);

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={() => setSidebarOpen(false)}
          title={collapsed ? translatedLabel : undefined}
          className={cn(
            "group flex items-center rounded-xl text-[13.5px] font-medium transition-colors",
            collapsed
              ? "mx-auto h-11 w-11 justify-center px-0"
              : "min-h-10 gap-3 px-3 py-2",
            isActive
              ? "bg-wine/10 text-wine font-semibold dark:bg-rose-950/50 dark:text-rose-300"
              : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          )}
        >
          <Icon
            className={cn(
              "shrink-0 transition-colors",
              collapsed ? "h-[18px] w-[18px]" : "h-4 w-4",
              isActive
                ? "text-wine dark:text-rose-300"
                : "text-slate-400 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-white"
            )}
            aria-hidden="true"
          />
          {!collapsed && (
            <>
              <span className="flex-1 truncate">
                {translatedLabel}
                {isViewOnly && (
                  <span className="ml-1 text-[11px] font-normal text-slate-400">
                    {t("shell.viewOnly", "(view)")}
                  </span>
                )}
              </span>
              {item.resource === "inquiries" && newInquiriesCount > 0 ? (
                <span className="bg-wine text-ivory rounded-full px-2 py-0.5 text-[11px] font-semibold">
                  {newInquiriesCount}
                </span>
              ) : (
                <ChevronRight
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 transition-opacity",
                    isActive
                      ? "text-wine opacity-100 dark:text-rose-300"
                      : "text-slate-400 opacity-0 group-hover:opacity-100"
                  )}
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </Link>
      </li>
    );
  };

  const sidebarContent = (
    <div className="border-warm-ivory-border bg-warm-ivory-card text-dark-espresso flex h-full flex-col border-r dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
      {/* Brand Header */}
      <div
        className={cn(
          "border-warm-ivory-border flex h-16 items-center border-b dark:border-slate-800",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        {!collapsed && (
          <Link
            href="/admin"
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <span className="bg-wine text-ivory flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-xs">
              <Crown className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="text-dark-espresso block truncate text-sm font-bold tracking-[0.08em] uppercase dark:text-white">
                SEPHÉLIA
              </span>
              <span className="text-wine block text-[10px] font-semibold tracking-wider uppercase dark:text-rose-300">
                {t("brand.subtitle", "Orthodox Events")}
              </span>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "hidden cursor-pointer items-center justify-center border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 lg:inline-flex dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800",
            collapsed ? "h-10 w-10 rounded-full" : "h-8 w-8 rounded-lg"
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Quick Search */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-2">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={menuQuery}
              onChange={(e) => setMenuQuery(e.target.value)}
              placeholder={t("shell.searchMenu", "Search menu or type /")}
              aria-label={t("shell.searchMenu", "Search admin menu")}
              className="focus:border-wine/50 focus:ring-wine/15 h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-11 pl-8 text-xs text-slate-700 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            />
            <kbd className="pointer-events-none absolute right-2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-900">
              ⌘K
            </kbd>
          </div>
        </div>
      )}

      {/* Grouped Navigation */}
      <nav
        aria-label="Admin Navigation"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-2"
      >
        {menuNav.length > 0 && (
          <div>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                {t("shell.section.menu", "Menu")}
              </p>
            )}
            <ul className="space-y-0.5">{menuNav.map(renderNavLink)}</ul>
          </div>
        )}

        {accessNav.length > 0 && (
          <div>
            {collapsed ? (
              <div className="my-2 flex justify-center text-slate-300">
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            ) : (
              <p className="mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                {t("shell.section.access", "Administration")}
              </p>
            )}
            <ul className="space-y-1">{accessNav.map(renderNavLink)}</ul>
          </div>
        )}

        {contentNav.length > 0 && (
          <div>
            {collapsed ? (
              <div className="my-2 flex justify-center text-slate-300">
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            ) : (
              <p className="mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                {t("shell.section.content", "Content")}
              </p>
            )}
            <ul className="space-y-1">{contentNav.map(renderNavLink)}</ul>
          </div>
        )}

        {systemNav.length > 0 && (
          <div>
            {collapsed ? (
              <div className="my-2 flex justify-center text-slate-300">
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            ) : (
              <p className="mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                {t("shell.section.system", "System")}
              </p>
            )}
            <ul className="space-y-1">{systemNav.map(renderNavLink)}</ul>
          </div>
        )}
      </nav>

      {/* Bottom User Profile Card */}
      <div className="border-t border-slate-200/80 p-2.5 dark:border-slate-800">
        <div
          className={cn(
            "flex items-center rounded-xl bg-slate-50/80 dark:bg-slate-800/80",
            collapsed
              ? "justify-center gap-1 px-1.5 py-2"
              : "justify-between gap-2 px-2.5 py-2"
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="bg-wine text-ivory flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold">
              {userInitial}
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800 dark:text-white">
                  {user.name}
                </p>
                <p className="text-wine truncate text-[11px] font-medium dark:text-rose-300">
                  {roleInfo.short}
                </p>
              </div>
            )}
          </div>

          <form action={signOutAction}>
            <button
              type="submit"
              title="Sign Out"
              aria-label="Sign Out"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-admin-shell="true"
      className={cn(
        "bg-warm-ivory text-dark-espresso flex min-h-screen",
        darkMode && "admin-dark bg-slate-950 text-slate-100"
      )}
    >
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 transition-all duration-200 lg:block",
          collapsed ? "w-[78px]" : "w-64"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="relative w-64 max-w-[82vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3.5 right-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar (64px) */}
        <header className="border-warm-ivory-border bg-warm-ivory-card/95 sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-soft inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <h2 className="text-dark-espresso truncate text-base font-bold tracking-tight sm:text-lg dark:text-white">
              {pageTitle}
            </h2>

            <span className="border-royal-wine/20 bg-royal-wine-tint text-royal-wine hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex dark:border-rose-400/20 dark:bg-rose-950/40 dark:text-rose-300">
              <span className="bg-royal-wine h-1.5 w-1.5 rounded-full dark:bg-rose-400" />
              <span>SEPHÉLIA CMS</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Global Search */}
            <form
              onSubmit={handleHeaderSearch}
              className="relative hidden md:block"
            >
              <Search
                className="text-dark-espresso-muted pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder={t("shell.searchPlaceholder", "Search...")}
                aria-label={t(
                  "shell.searchPlaceholder",
                  "Jump to admin module"
                )}
                className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso placeholder:text-dark-espresso-muted/70 focus:border-royal-wine/40 h-9 w-44 rounded-full border pr-3 pl-8 text-xs focus:bg-white focus:outline-none lg:w-56 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-800"
              />
            </form>

            {/* Language Switcher Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                aria-expanded={langMenuOpen}
                aria-haspopup="menu"
                className="border-warm-ivory-border bg-warm-ivory-card text-dark-espresso hover:bg-warm-ivory-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Globe
                  className="h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <span>{locale.toUpperCase()}</span>
                <ChevronDown
                  className="h-3 w-3 text-slate-400"
                  aria-hidden="true"
                />
              </button>
              {langMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-40 mt-1.5 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-800"
                >
                  {(
                    [
                      { code: "en", label: t("shell.lang.en", "English") },
                      { code: "am", label: t("shell.lang.am", "አማርኛ") },
                      { code: "om", label: t("shell.lang.om", "Afaan Oromoo") },
                    ] as const satisfies ReadonlyArray<{
                      code: AdminLocale;
                      label: string;
                    }>
                  ).map((loc) => {
                    const isSelected = locale === loc.code;
                    return (
                      <button
                        key={loc.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        onClick={() => {
                          setLocale(loc.code);
                          setLangMenuOpen(false);
                          router.refresh();
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors",
                          isSelected
                            ? "bg-wine/10 text-wine font-semibold dark:bg-rose-950/50 dark:text-rose-300"
                            : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                        )}
                      >
                        <span>{loc.label}</span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                  <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                  <Link
                    href={`/${locale}`}
                    target="_blank"
                    onClick={() => setLangMenuOpen(false)}
                    className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                  >
                    <span>
                      {t("shell.viewLiveSite", "Open Live Site")} (/{locale})
                    </span>
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </Link>
                </div>
              )}
            </div>

            {/* Fullscreen / Focus Toggle (matching header icon) */}
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-amber-200/80 bg-amber-50 text-amber-600 transition-colors hover:bg-amber-100 sm:inline-flex dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-400"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Compact Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-2.5 pl-1.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <span className="bg-antique-gold/20 text-dark-espresso flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold dark:bg-amber-500/20 dark:text-amber-300">
                  {userInitial}
                </span>
                <span className="hidden text-xs font-semibold text-slate-700 sm:inline dark:text-slate-200">
                  {roleInfo.short}
                </span>
                <ChevronDown
                  className="h-3 w-3 text-slate-400"
                  aria-hidden="true"
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                  <div className="border-b border-slate-100 px-2.5 py-2 dark:border-slate-700">
                    <p className="truncate text-xs font-semibold text-slate-800 dark:text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/admin/change-password"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                    <span>{t("shell.changePassword", "Change Password")}</span>
                  </Link>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="text-royal-wine flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{t("shell.signOut", "Sign Out")}</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Slim Bottom Status Bar */}
        <footer className="flex h-10 items-center justify-between border-t border-slate-200/80 bg-white px-4 text-[11.5px] text-slate-500 sm:px-6 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} SEPHÉLIA{" "}
            {t("brand.subtitle", "Orthodox Events")} •{" "}
            {t("shell.allRightsReserved", "All rights reserved")}
          </p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{t("shell.systemOnline", "System Online")}</span>
            </span>
            <span className="font-mono text-slate-400">v1.0.0</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

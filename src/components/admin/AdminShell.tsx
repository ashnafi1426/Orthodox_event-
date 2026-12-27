"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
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
  href: string;
  resource: AdminResource;
  section?: "menu" | "content" | "system";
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
    href: "/admin",
    resource: "dashboard",
    section: "menu",
    icon: LayoutDashboard,
  },
  {
    label: "Pages",
    href: "/admin/pages",
    resource: "pages",
    section: "content",
    icon: FileText,
  },
  {
    label: "Services",
    href: "/admin/services",
    resource: "services",
    section: "content",
    icon: Briefcase,
  },
  {
    label: "Portfolio",
    href: "/admin/portfolio",
    resource: "portfolio",
    section: "content",
    icon: FolderKanban,
  },
  {
    label: "Gallery",
    href: "/admin/gallery",
    resource: "gallery",
    section: "content",
    icon: ImageIcon,
  },
  {
    label: "Invitations",
    href: "/admin/invitations",
    resource: "invitations",
    section: "content",
    icon: MailOpen,
  },
  {
    label: "Blog / Resources",
    href: "/admin/blog",
    resource: "blog",
    section: "content",
    icon: BookOpen,
  },
  {
    label: "Inquiries",
    href: "/admin/inquiries",
    resource: "inquiries",
    section: "content",
    icon: Inbox,
  },
  {
    label: "Testimonials",
    href: "/admin/testimonials",
    resource: "testimonials",
    section: "content",
    icon: MessageSquareQuote,
  },
  {
    label: "Team",
    href: "/admin/team",
    resource: "pages",
    section: "content",
    icon: UserRound,
  },
  {
    label: "Languages",
    href: "/admin/languages",
    resource: "languages",
    section: "content",
    icon: Languages,
  },
  {
    label: "SEO",
    href: "/admin/seo",
    resource: "seo",
    section: "content",
    icon: TrendingUp,
  },
  {
    label: "Import Content",
    href: "/admin/import",
    resource: "pages",
    section: "content",
    icon: Upload,
  },
  {
    label: "Users & Roles",
    href: "/admin/users",
    resource: "users",
    section: "system",
    icon: Users,
  },
  {
    label: "Role Management",
    href: "/admin/roles",
    resource: "users",
    section: "system",
    icon: Shield,
  },
  {
    label: "Permissions",
    href: "/admin/permissions",
    resource: "users",
    section: "system",
    icon: KeyRound,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    resource: "settings",
    section: "system",
    icon: Settings,
  },
  {
    label: "Launch Check",
    href: "/admin/launch-readiness",
    resource: "settings",
    section: "system",
    icon: Rocket,
  },
  {
    label: "Audit Log",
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
  const [activeLang, setActiveLang] = React.useState<"EN" | "AM" | "OM">("EN");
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
    ? visibleNav.filter((item) => item.label.toLowerCase().includes(q))
    : visibleNav;

  const menuNav = filteredNav.filter((item) => item.section === "menu");
  const contentNav = filteredNav.filter((item) => item.section === "content");
  const systemNav = filteredNav.filter((item) => item.section === "system");
  const roleInfo = ROLE_DISPLAY[user.role];

  const activeNavItem = visibleNav.find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(item.href)
  );
  const pageTitle = activeNavItem?.label ?? "Admin Console";

  const userInitial = (user.name?.trim()[0] || "S").toUpperCase();

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = headerQuery.trim().toLowerCase();
    if (!term) return;
    const match = visibleNav.find((item) =>
      item.label.toLowerCase().includes(term)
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

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={() => setSidebarOpen(false)}
          title={collapsed ? item.label : undefined}
          className={cn(
            "group flex items-center rounded-r-xl border-l-[3px] text-[13.5px] font-medium transition-colors",
            collapsed
              ? "mx-auto h-11 w-11 justify-center rounded-xl border-l-0 px-0"
              : "min-h-10 gap-3 px-3 py-2",
            isActive
              ? "border-gold bg-wine text-ivory font-semibold shadow-xs"
              : "text-ivory/80 hover:bg-ivory/10 hover:text-ivory border-transparent"
          )}
        >
          <Icon
            className={cn(
              "shrink-0 transition-colors",
              collapsed ? "h-[18px] w-[18px]" : "h-4 w-4",
              isActive ? "text-gold" : "text-ivory/60 group-hover:text-ivory"
            )}
            aria-hidden="true"
          />
          {!collapsed && (
            <>
              <span className="flex-1 truncate">
                {item.label}
                {isViewOnly && (
                  <span className="text-ivory/55 ml-1 text-[11px] font-normal">
                    (view)
                  </span>
                )}
              </span>
              {item.resource === "inquiries" && newInquiriesCount > 0 ? (
                <span className="bg-gold text-espresso rounded-full px-2 py-0.5 text-[11px] font-semibold">
                  {newInquiriesCount}
                </span>
              ) : (
                <ChevronRight
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 transition-opacity",
                    isActive
                      ? "text-gold opacity-100"
                      : "text-ivory/40 opacity-0 group-hover:opacity-100"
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
    <div className="bg-espresso text-ivory border-ivory/10 flex h-full flex-col border-r dark:border-slate-800 dark:bg-slate-900">
      {/* Brand Header */}
      <div
        className={cn(
          "border-ivory/12 flex h-16 items-center border-b dark:border-slate-800",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        {!collapsed && (
          <Link
            href="/admin"
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <span className="bg-wine text-ivory flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <Crown className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="text-ivory block truncate text-sm font-bold tracking-[0.12em] uppercase">
                SEPHÉLIA
              </span>
              <span className="text-gold block text-[10px] font-semibold tracking-wider uppercase">
                Orthodox Events
              </span>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "border-ivory/20 text-ivory/75 hover:bg-ivory/10 hover:text-ivory hidden cursor-pointer items-center justify-center border transition-colors lg:inline-flex",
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
              className="text-ivory/50 pointer-events-none absolute left-3 h-3.5 w-3.5"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={menuQuery}
              onChange={(e) => setMenuQuery(e.target.value)}
              placeholder="Search menu or type /"
              aria-label="Search admin menu"
              className="border-ivory/20 bg-ivory/10 text-ivory placeholder:text-ivory/50 focus:border-gold focus:ring-gold/25 h-9 w-full rounded-xl border pr-11 pl-8 text-xs focus:ring-2 focus:outline-none"
            />
            <kbd className="border-ivory/20 bg-ivory/10 text-ivory/70 pointer-events-none absolute right-2 rounded border px-1.5 py-0.5 text-[10px] font-medium">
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
              <p className="text-ivory/50 mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                Menu
              </p>
            )}
            <ul className="space-y-0.5">{menuNav.map(renderNavLink)}</ul>
          </div>
        )}

        {contentNav.length > 0 && (
          <div>
            {collapsed ? (
              <div className="text-ivory/35 my-2 flex justify-center">
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            ) : (
              <p className="text-ivory/50 mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                Content
              </p>
            )}
            <ul className="space-y-1">{contentNav.map(renderNavLink)}</ul>
          </div>
        )}

        {systemNav.length > 0 && (
          <div>
            {collapsed ? (
              <div className="text-ivory/35 my-2 flex justify-center">
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            ) : (
              <p className="text-ivory/50 mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                System
              </p>
            )}
            <ul className="space-y-1">{systemNav.map(renderNavLink)}</ul>
          </div>
        )}
      </nav>

      {/* Bottom User Profile Card */}
      <div className="border-ivory/12 border-t p-2.5 dark:border-slate-800">
        <div
          className={cn(
            "bg-ivory/10 flex items-center rounded-xl dark:bg-slate-800/80",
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
                <p className="text-ivory truncate text-xs font-semibold">
                  {user.name}
                </p>
                <p className="text-gold truncate text-[11px] font-medium">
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
              className="text-ivory/70 hover:bg-ivory/15 hover:text-ivory inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors"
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
        "bg-ivory text-espresso flex min-h-screen",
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
        <header className="border-espresso/12 bg-ivory/95 sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <h2 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
              {pageTitle}
            </h2>

            <span className="border-royal-wine/20 bg-royal-wine/5 text-royal-wine hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex dark:border-rose-400/20 dark:bg-rose-950/40 dark:text-rose-300">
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
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Jump to admin module"
                className="focus:border-royal-wine/40 h-9 w-44 rounded-full border border-slate-200 bg-slate-50/70 pr-3 pl-8 text-xs text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none lg:w-56 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-800"
              />
            </form>

            {/* Language Switcher Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Globe
                  className="h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <span>{activeLang}</span>
                <ChevronDown
                  className="h-3 w-3 text-slate-400"
                  aria-hidden="true"
                />
              </button>
              {langMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                  {(
                    [
                      { code: "EN", label: "English (/en)", href: "/en" },
                      { code: "AM", label: "አማርኛ (/am)", href: "/am" },
                      { code: "OM", label: "Afaan Oromoo (/om)", href: "/om" },
                    ] as const
                  ).map((loc) => (
                    <Link
                      key={loc.code}
                      href={loc.href}
                      target="_blank"
                      onClick={() => {
                        setActiveLang(loc.code);
                        setLangMenuOpen(false);
                      }}
                      className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <span>{loc.label}</span>
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    </Link>
                  ))}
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
                    <span>Change Password</span>
                  </Link>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="text-royal-wine flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>

        {/* Slim Bottom Status Bar */}
        <footer className="flex h-10 items-center justify-between border-t border-slate-200/80 bg-white px-4 text-[11.5px] text-slate-500 sm:px-6 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} SEPHÉLIA Orthodox Events • All rights
            reserved
          </p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>System Online</span>
            </span>
            <span className="font-mono text-slate-400">v1.0.0</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  CalendarHeart,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  ShieldCheck,
  Upload,
  Users,
  X,
} from "lucide-react";
import type { AdminRole } from "@/generated/prisma/client";
import { can, type AdminResource } from "@/modules/auth/permissions";
import { signOutAction } from "@/modules/auth/actions";
import { Badge } from "@/components/ui/Badge";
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
  section?: "main" | "system";
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_DISPLAY: Record<AdminRole, { title: string; scope: string }> = {
  SUPER_ADMIN: {
    title: "Super Administrator",
    scope: "Full access to all modules",
  },
  CONTENT_ADMIN: {
    title: "Content Administrator",
    scope: "Pages, services, blog & templates",
  },
  PORTFOLIO_MANAGER: {
    title: "Portfolio Manager",
    scope: "Portfolio projects & media gallery",
  },
  INQUIRY_MANAGER: {
    title: "Inquiry Manager",
    scope: "Inquiries & invitation orders",
  },
};

export const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    resource: "dashboard",
    section: "main",
    icon: LayoutDashboard,
  },
  {
    label: "Pages",
    href: "/admin/pages",
    resource: "pages",
    section: "main",
    icon: FileText,
  },
  {
    label: "Services",
    href: "/admin/services",
    resource: "services",
    section: "main",
    icon: Briefcase,
  },
  {
    label: "Portfolio",
    href: "/admin/portfolio",
    resource: "portfolio",
    section: "main",
    icon: FolderKanban,
  },
  {
    label: "Gallery",
    href: "/admin/gallery",
    resource: "gallery",
    section: "main",
    icon: ImageIcon,
  },
  {
    label: "Invitations",
    href: "/admin/invitations",
    resource: "invitations",
    section: "main",
    icon: CalendarHeart,
  },
  {
    label: "Blog / Resources",
    href: "/admin/blog",
    resource: "blog",
    section: "main",
    icon: FileText,
  },
  {
    label: "Inquiries",
    href: "/admin/inquiries",
    resource: "inquiries",
    section: "main",
    icon: Inbox,
  },
  {
    label: "Testimonials",
    href: "/admin/testimonials",
    resource: "testimonials",
    section: "main",
    icon: MessageSquareQuote,
  },
  {
    label: "Languages",
    href: "/admin/languages",
    resource: "languages",
    section: "main",
    icon: Globe,
  },
  {
    label: "SEO",
    href: "/admin/seo",
    resource: "seo",
    section: "main",
    icon: Search,
  },
  {
    label: "Users & Roles",
    href: "/admin/users",
    resource: "users",
    section: "system",
    icon: Users,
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
    label: "Audit Log",
    href: "/admin/audit",
    resource: "audit",
    section: "system",
    icon: ShieldCheck,
  },
  {
    label: "Bulk Import",
    href: "/admin/import",
    resource: "pages",
    section: "system",
    icon: Upload,
  },
  {
    label: "Launch Readiness",
    href: "/admin/launch-readiness",
    resource: "settings",
    section: "system",
    icon: ShieldCheck,
  },
];

export function getSidebarNavForResources(allowedResources: AdminResource[]) {
  const allowedSet = new Set(allowedResources);
  return ADMIN_NAV_ITEMS.filter((item) => allowedSet.has(item.resource));
}

export interface AdminShellProps {
  user: AdminUserSummary;
  allowedReadResources?: AdminResource[];
  newInquiriesCount?: number;
  children: React.ReactNode;
}

export function AdminShell({
  user,
  allowedReadResources,
  newInquiriesCount = 0,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const visibleNav = allowedReadResources
    ? getSidebarNavForResources(allowedReadResources)
    : ADMIN_NAV_ITEMS.filter((item) => can(user, "read", item.resource));

  const segments = pathname
    .replace(/^\/admin\/?/, "")
    .split("/")
    .filter(Boolean);

  const mainNav = visibleNav.filter((item) => item.section !== "system");
  const systemNav = visibleNav.filter((item) => item.section === "system");
  const roleInfo = ROLE_DISPLAY[user.role];

  const renderNavLink = (item: NavItem) => {
    const Icon = item.icon;
    const isActive =
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href);
    const isViewOnly =
      item.resource !== "dashboard" &&
      item.resource !== "audit" &&
      !can(user, "update", item.resource);

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={() => setSidebarOpen(false)}
          className={cn(
            "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            isActive
              ? "bg-royal-wine text-warm-ivory shadow-xs"
              : "text-warm-ivory/80 hover:bg-warm-ivory/10 hover:text-warm-ivory"
          )}
        >
          <Icon className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true" />
          <span className="flex-1">
            {item.label}
            {isViewOnly && (
              <span className="text-warm-ivory/55 ml-1.5 text-xs font-normal">
                (view only)
              </span>
            )}
          </span>
          {item.resource === "inquiries" && newInquiriesCount > 0 && (
            <span className="bg-antique-gold text-dark-espresso rounded-full px-2 py-0.5 text-[11px] font-semibold">
              {newInquiriesCount}
            </span>
          )}
        </Link>
      </li>
    );
  };

  const sidebarContent = (
    <div className="bg-dark-espresso text-warm-ivory flex h-full flex-col">
      <div className="px-5 pt-6 pb-4">
        <Link href="/admin" className="block">
          <span className="font-serif text-xl font-medium tracking-[0.14em] uppercase">
            SEPHÉLIA
          </span>
          <span className="text-warm-ivory/65 mt-0.5 block text-xs">
            Admin dashboard
          </span>
        </Link>
      </div>

      <nav
        aria-label="Admin Navigation"
        className="flex-1 overflow-y-auto px-3 py-2"
      >
        <ul className="space-y-0.5">{mainNav.map(renderNavLink)}</ul>

        {systemNav.length > 0 && (
          <div className="mt-6">
            <p className="text-warm-ivory/45 mb-2 px-3 text-[10px] font-semibold tracking-[0.18em] uppercase">
              System
            </p>
            <ul className="space-y-0.5">{systemNav.map(renderNavLink)}</ul>
          </div>
        )}
      </nav>

      <div className="p-3">
        <div className="border-warm-ivory/15 bg-warm-ivory/[0.03] rounded-lg border px-3.5 py-3">
          <p className="text-warm-ivory/60 text-[11px]">Signed in as</p>
          <p className="text-warm-ivory mt-0.5 text-sm font-semibold">
            {roleInfo.title}
          </p>
          <p className="text-warm-ivory/65 mt-0.5 text-[11px]">
            {roleInfo.scope}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-warm-ivory text-dark-espresso flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="bg-dark-espresso/60 fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="relative w-64 max-w-[80vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="text-warm-ivory hover:bg-warm-ivory/10 absolute top-4 right-3 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-warm-ivory-border bg-warm-ivory-soft sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-4 border-b px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Admin Breadcrumb" className="text-sm">
              <ol className="text-dark-espresso-muted flex items-center gap-2">
                <li>
                  <Link href="/admin" className="hover:text-royal-wine">
                    Admin
                  </Link>
                </li>
                {segments.map((seg, idx) => (
                  <li key={`${seg}-${idx}`} className="flex items-center gap-2">
                    <span>/</span>
                    <span className="text-dark-espresso capitalize">
                      {seg.replace(/-/g, " ")}
                    </span>
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right">
              <p className="text-dark-espresso text-sm font-medium">
                {user.name}
              </p>
              <Badge variant="wine" className="mt-0.5 text-[10px]">
                {user.role}
              </Badge>
            </div>

            <Link
              href="/admin/change-password"
              title="Change Password"
              className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Password</span>
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

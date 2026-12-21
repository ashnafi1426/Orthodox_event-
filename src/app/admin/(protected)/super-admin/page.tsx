import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Minus,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import type { AdminRole } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { can, type AdminResource } from "@/modules/auth/permissions";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ForbiddenView } from "@/components/admin/ForbiddenView";

const MATRIX_ROLES: Array<{ role: AdminRole; label: string }> = [
  { role: "SUPER_ADMIN", label: "Super Admin" },
  { role: "CONTENT_ADMIN", label: "Content Admin" },
  { role: "PORTFOLIO_MANAGER", label: "Portfolio Manager" },
  { role: "INQUIRY_MANAGER", label: "Inquiry Manager" },
];

const MATRIX_RESOURCES: Array<{ resource: AdminResource; label: string }> = [
  { resource: "pages", label: "Pages" },
  { resource: "portfolio", label: "Portfolio" },
  { resource: "inquiries", label: "Inquiries" },
  { resource: "settings", label: "System Settings" },
  { resource: "users", label: "Users" },
];

function getPermissionCell(role: AdminRole, resource: AdminResource) {
  const subject = { role, isActive: true };
  const canManage = can(subject, "manage", resource);
  const canUpdate = can(subject, "update", resource);
  const canRead = can(subject, "read", resource);

  if (canManage) {
    return { level: "full" as const, text: "Full access" };
  }
  if (canUpdate) {
    return { level: "edit" as const, text: "View & Edit" };
  }
  if (canRead) {
    return { level: "read" as const, text: "View only" };
  }
  return { level: "none" as const, text: "No access" };
}

export default async function SuperAdminDashboardPage() {
  const { authorized, user } = await requireAdminPage("read", "users");
  if (!authorized || user?.role !== "SUPER_ADMIN") {
    return <ForbiddenView />;
  }

  const [
    inquiriesCount,
    portfoliosCount,
    publishedPagesCount,
    activeAdminsCount,
    settingsRows,
    recentLogs,
  ] = await Promise.all([
    db.inquiry.count(),
    db.portfolioProject.count({
      where: { deletedAt: null, status: "PUBLISHED" },
    }),
    db.page.count({
      where: { deletedAt: null, status: "PUBLISHED" },
    }),
    db.adminUser.count({
      where: { isActive: true },
    }),
    db.siteSetting.findMany({
      where: { key: { in: ["contact", "seo", "analytics"] } },
    }),
    db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        actor: {
          select: { name: true, role: true },
        },
      },
    }),
  ]);

  const settingsMap = new Map(
    settingsRows.map((r) => [r.key, (r.value as Record<string, string>) ?? {}])
  );
  const contact = settingsMap.get("contact") ?? {};
  const seo = settingsMap.get("seo") ?? {};

  const kpis = [
    {
      label: "Total Inquiries",
      value: inquiriesCount,
      hint: "Client consultations",
      href: "/admin/inquiries",
    },
    {
      label: "Active Portfolios",
      value: portfoliosCount,
      hint: "Published celebrations",
      href: "/admin/portfolio",
    },
    {
      label: "Published Pages",
      value: publishedPagesCount,
      hint: "Live CMS pages",
      href: "/admin/pages",
    },
    {
      label: "Admin Users",
      value: activeAdminsCount,
      hint: "Active roles assigned",
      href: "/admin/users",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
            Super Admin / Overview &amp; System Control
          </p>
          <h1 className="font-heading text-dark-espresso mt-1 text-3xl font-medium sm:text-4xl">
            Overview &amp; System Control
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/launch-readiness"
            className={buttonClasses({
              variant: "secondary",
              className: "gap-1.5",
            })}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Launch Readiness</span>
          </Link>
          <Link
            href="/en"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({
              variant: "primary",
              className: "gap-1.5",
            })}
          >
            <span>View Live Site</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group border-warm-ivory-border bg-warm-ivory-soft hover:border-antique-gold rounded-xl border p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-dark-espresso-muted text-xs font-medium">
                {card.label}
              </p>
              <ArrowRight
                className="text-royal-wine h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
            <p className="font-heading text-dark-espresso mt-3 text-4xl font-semibold">
              {card.value}
            </p>
            <p className="text-dark-espresso-muted mt-1 text-xs">{card.hint}</p>
          </Link>
        ))}
      </div>

      {/* Role & Permission Matrix */}
      <section className="border-warm-ivory-border border-t-antique-gold bg-warm-ivory-soft overflow-hidden rounded-xl border border-t-2 shadow-xs">
        <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-4 border-b px-6 py-5">
          <div>
            <h2 className="font-heading text-dark-espresso text-2xl font-medium">
              Role &amp; Permission Matrix
            </h2>
            <p className="text-dark-espresso-muted mt-0.5 text-xs">
              System access enforced server-side across all 4 administrator
              roles
            </p>
          </div>
          <Link
            href="/admin/users"
            className={buttonClasses({
              variant: "primary",
              className: "gap-1.5 text-xs",
            })}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Manage Admin Users</span>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted border-b text-xs font-semibold tracking-wider uppercase">
              <tr>
                <th className="px-6 py-3.5">Role</th>
                {MATRIX_RESOURCES.map((res) => (
                  <th key={res.resource} className="px-4 py-3.5">
                    {res.label}
                  </th>
                ))}
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-warm-ivory-border/70 divide-y">
              {MATRIX_ROLES.map((r) => (
                <tr key={r.role} className="hover:bg-warm-ivory/60">
                  <td className="text-dark-espresso px-6 py-4 font-medium">
                    {r.label}
                  </td>
                  {MATRIX_RESOURCES.map((res) => {
                    const cell = getPermissionCell(r.role, res.resource);
                    return (
                      <td key={res.resource} className="px-4 py-4">
                        {cell.level === "none" ? (
                          <span className="text-dark-espresso-muted inline-flex items-center gap-1.5 text-xs">
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{cell.text}</span>
                          </span>
                        ) : (
                          <span className="text-dark-espresso inline-flex items-center gap-1.5 text-xs font-medium">
                            <CheckCircle2
                              className="text-royal-wine h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{cell.text}</span>
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-6 py-4">
                    <Badge
                      variant={r.role === "SUPER_ADMIN" ? "gold" : "neutral"}
                    >
                      {r.role === "SUPER_ADMIN" ? "All Access" : "Active"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* General Settings Summary + Recent Audit Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="border-warm-ivory-border border-t-antique-gold bg-warm-ivory-soft rounded-xl border border-t-2 p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-dark-espresso text-2xl font-medium">
              General Website Settings
            </h2>
            <Link
              href="/admin/settings"
              className="text-royal-wine text-xs font-medium hover:underline"
            >
              Edit Settings →
            </Link>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="border-warm-ivory-border bg-warm-ivory rounded-lg border px-4 py-3">
              <dt className="text-dark-espresso-muted text-xs font-medium">
                Global Site Title
              </dt>
              <dd className="text-dark-espresso mt-0.5 font-medium">
                {seo.defaultTitle || "SEPHÉLIA Orthodox Events"}
              </dd>
            </div>
            <div className="border-warm-ivory-border bg-warm-ivory rounded-lg border px-4 py-3">
              <dt className="text-dark-espresso-muted text-xs font-medium">
                Contact Phone &amp; WhatsApp
              </dt>
              <dd className="text-dark-espresso mt-0.5">
                {contact.phone || "[Not configured]"} ·{" "}
                {contact.whatsapp || "[No WhatsApp]"}
              </dd>
            </div>
            <div className="border-warm-ivory-border bg-warm-ivory rounded-lg border px-4 py-3">
              <dt className="text-dark-espresso-muted text-xs font-medium">
                Office Address
              </dt>
              <dd className="text-dark-espresso mt-0.5">
                {contact.address || "[Not configured]"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="border-warm-ivory-border border-t-antique-gold bg-warm-ivory-soft overflow-hidden rounded-xl border border-t-2 shadow-xs lg:col-span-7">
          <div className="border-warm-ivory-border border-b px-6 py-4">
            <h2 className="font-heading text-dark-espresso text-2xl font-medium">
              Audit &amp; Activity Log
            </h2>
          </div>

          <div className="divide-warm-ivory-border/70 divide-y">
            {recentLogs.length === 0 ? (
              <p className="text-dark-espresso-muted p-6 text-sm">
                No audit entries recorded yet.
              </p>
            ) : (
              recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 text-xs"
                >
                  <div>
                    <span className="text-royal-wine font-semibold">
                      {log.action}
                    </span>
                    <span className="text-dark-espresso-muted mx-1.5">·</span>
                    <span className="text-dark-espresso">
                      {log.entity}
                      {log.entityId ? ` (${log.entityId})` : ""}
                    </span>
                  </div>
                  <div className="text-dark-espresso-muted">
                    {log.actor?.name ?? "System"} ·{" "}
                    {log.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

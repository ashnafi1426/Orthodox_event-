"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { AdminRole } from "@/generated/prisma/client";
import { cn } from "@/lib/cn";
import { useAdminI18n } from "./AdminI18nContext";

type RecentActivityItem = {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  actorName: string;
  actorRole: AdminRole | null;
  createdAt: string;
};

type SuperAdminData = {
  role: "SUPER_ADMIN";
  activeUsers: number;
  newInquiries: number;
  unassignedInquiries: number;
  publishedPages: number;
  draftPages: number;
  publishedPortfolios: number;
  mediaAwaitingApproval: number;
  pendingTestimonials: number;
  failedLogins24h?: number;
  byStatus: Record<string, number>;
  recentActivity: RecentActivityItem[];
};

type ContentAdminData = {
  role: "CONTENT_ADMIN";
  draftPages: number;
  draftServices: number;
  publishedServices?: number;
  draftPosts: number;
  publishedPosts?: number;
  totalDrafts: number;
  pendingTestimonials: number;
  missingTranslations?: number;
  missingSeo?: number;
};

type PortfolioManagerData = {
  role: "PORTFOLIO_MANAGER";
  publishedProjects: number;
  draftProjects: number;
  projectsAwaitingPermission: number;
  mediaAwaitingApproval: number;
};

type UpcomingEventItem = {
  id: string;
  fullName: string;
  eventType: string | null;
  eventDate: string;
  status: string;
};

type InquiryManagerData = {
  role: "INQUIRY_MANAGER";
  newInquiries: number;
  unassignedInquiries: number;
  followUpsDue?: number;
  upcomingEvents?: UpcomingEventItem[];
  byStatus: Record<string, number>;
};

type WidgetPayload =
  SuperAdminData | ContentAdminData | PortfolioManagerData | InquiryManagerData;

const ENDPOINT_BY_ROLE: Record<AdminRole, string> = {
  SUPER_ADMIN: "/api/admin/widgets/super-admin",
  CONTENT_ADMIN: "/api/admin/widgets/content-admin",
  PORTFOLIO_MANAGER: "/api/admin/widgets/portfolio-manager",
  INQUIRY_MANAGER: "/api/admin/widgets/inquiry-manager",
};

const PIPELINE_ROWS: Array<{ key: string; label: string; muted?: boolean }> = [
  { key: "NEW", label: "New" },
  { key: "CONTACTED", label: "Contacted" },
  { key: "CONSULTATION_SCHEDULED", label: "Consultation Scheduled" },
  { key: "PROPOSAL_SENT", label: "Proposal Sent" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled", muted: true },
];

const ROLE_META: Record<
  AdminRole,
  {
    title: string;
    badge: string;
    subtitle: string;
    ctaLabel: string;
    ctaHref: string;
  }
> = {
  SUPER_ADMIN: {
    title: "Administrator Dashboard",
    badge: "Super Admin",
    subtitle:
      "Real-time overview of inquiries, portfolio approvals, published content, and team operations.",
    ctaLabel: "New Project",
    ctaHref: "/admin/portfolio/new",
  },
  CONTENT_ADMIN: {
    title: "Content Dashboard",
    badge: "Content Admin",
    subtitle:
      "Manage services, blog resources, multilingual copy, and client testimonials.",
    ctaLabel: "New Service",
    ctaHref: "/admin/services?new=1",
  },
  PORTFOLIO_MANAGER: {
    title: "Portfolio Dashboard",
    badge: "Portfolio Mgr",
    subtitle:
      "Oversee published celebrations, client permissions, and media gallery approvals.",
    ctaLabel: "Upload Project",
    ctaHref: "/admin/portfolio/new",
  },
  INQUIRY_MANAGER: {
    title: "Inquiry Dashboard",
    badge: "Inquiry Mgr",
    subtitle:
      "Track consultation requests, staff assignments, and active event bookings.",
    ctaLabel: "View Inquiries",
    ctaHref: "/admin/inquiries",
  },
};

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60_000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

function formatActivityText(item: RecentActivityItem): {
  actor: string;
  verb: string;
} {
  const actor = item.actorName || "System";
  const verb = item.action.toLowerCase().replace(/_/g, " ");
  return { actor, verb: `${verb} (${item.entity})` };
}

export function RoleDashboardWidgets({ role }: { role: AdminRole }) {
  const { t } = useAdminI18n();
  const [data, setData] = React.useState<WidgetPayload | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [refreshTick, setRefreshTick] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    const url = ENDPOINT_BY_ROLE[role];
    fetch(url, { credentials: "same-origin" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Widget request failed (${res.status})`);
        }
        return (await res.json()) as WidgetPayload;
      })
      .then((payload) => {
        if (active) {
          setError(null);
          setData(payload);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load widget"
          );
        }
      })
      .finally(() => {
        if (active) setRefreshing(false);
      });
    return () => {
      active = false;
    };
  }, [role, refreshTick]);

  const handleRefresh = () => {
    setRefreshing(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  const roleMeta = ROLE_META[role];
  const localizedRoleTitle =
    role === "SUPER_ADMIN"
      ? t("dash.superAdminTitle", roleMeta.title)
      : role === "CONTENT_ADMIN"
        ? t("dash.contentAdminTitle", roleMeta.title)
        : role === "PORTFOLIO_MANAGER"
          ? t("dash.portfolioMgrTitle", roleMeta.title)
          : t("dash.inquiryMgrTitle", roleMeta.title);
  const localizedRoleSubtitle =
    role === "SUPER_ADMIN"
      ? t("dash.superAdminSubtitle", roleMeta.subtitle)
      : role === "CONTENT_ADMIN"
        ? t("dash.contentAdminSubtitle", roleMeta.subtitle)
        : role === "PORTFOLIO_MANAGER"
          ? t("dash.portfolioMgrSubtitle", roleMeta.subtitle)
          : t("dash.inquiryMgrSubtitle", roleMeta.subtitle);
  const localizedRoleBadge = t(`role.${role}.short`, roleMeta.badge);
  const localizedCtaLabel =
    role === "SUPER_ADMIN"
      ? t("dash.newProject", roleMeta.ctaLabel)
      : role === "CONTENT_ADMIN"
        ? t("services.new", roleMeta.ctaLabel)
        : role === "PORTFOLIO_MANAGER"
          ? t("dash.newProject", roleMeta.ctaLabel)
          : t("dash.viewInquiries", roleMeta.ctaLabel);

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-700/80 dark:bg-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px] dark:text-white">
                {localizedRoleTitle}
              </h1>
              <span className="border-amber-200/80 bg-amber-50/80 text-amber-800 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
                SEPHÉLIA
              </span>
              <span className="bg-wine/10 text-wine inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold dark:bg-rose-950/50 dark:text-rose-300">
                {localizedRoleBadge}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {localizedRoleSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
                aria-hidden="true"
              />
              <span>{t("dash.refresh", "Refresh")}</span>
            </button>
            <Link
              href={roleMeta.ctaHref}
              className="bg-wine text-ivory hover:bg-espresso inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-xs transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{localizedCtaLabel}</span>
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <div className="border-royal-wine/30 text-royal-wine rounded-2xl border bg-rose-50/70 p-4 text-sm font-medium">
          {error}
        </div>
      )}

      {!data && !error && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
            />
          ))}
        </div>
      )}

      {data?.role === "SUPER_ADMIN" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label={t("dash.kpi.newInquiries", "New inquiries")}
              value={data.newInquiries}
              sublabel={`${data.unassignedInquiries} ${t("dash.kpi.unassigned", "unassigned")}`}
              accent="wine"
              icon={Inbox}
            />
            <KpiCard
              label={t("dash.kpi.publishedPages", "Published pages")}
              value={data.publishedPages}
              sublabel={`${data.draftPages} ${t("dash.kpi.drafts", "drafts")}`}
              accent="emerald"
              icon={FileText}
            />
            <KpiCard
              label={t("dash.kpi.portfolioProjects", "Portfolio projects")}
              value={data.publishedPortfolios}
              sublabel={`${data.mediaAwaitingApproval} ${t("dash.kpi.mediaAwaiting", "media awaiting approval")}`}
              accent="indigo"
              icon={FolderKanban}
            />
            <KpiCard
              label={t("dash.kpi.activeUsers", "Active users")}
              value={data.activeUsers}
              sublabel={
                (data.failedLogins24h ?? 0) > 0
                  ? `${data.failedLogins24h} security alerts (24h)`
                  : t("dash.kpi.acrossRoles", "Across 4 admin roles")
              }
              accent="amber"
              icon={Users}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-7 dark:border-slate-700/80 dark:bg-slate-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {t("dash.pipeline.title", "Inquiry pipeline")}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t("dash.pipeline.subtitle", "Live distribution across consultation stages")}
                  </p>
                </div>
                <span className="bg-wine/10 text-wine flex h-9 w-9 items-center justify-center rounded-xl">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <InquiryPipelineBars byStatus={data.byStatus} />
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-5 dark:border-slate-700/80 dark:bg-slate-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {t("dash.activity.title", "Recent activity")}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t("dash.activity.subtitle", "Latest audit trail events")}
                  </p>
                </div>
                <Link
                  href="/admin/audit"
                  className="text-wine text-xs font-semibold hover:underline"
                >
                  {t("common.viewAll", "View all")} →
                </Link>
              </div>
              {data.recentActivity.length === 0 ? (
                <p className="text-espresso/65 mt-4 text-sm">
                  No recent activity recorded yet.
                </p>
              ) : (
                <ul className="divide-espresso/10 mt-4 divide-y">
                  {data.recentActivity.map((item) => {
                    const text = formatActivityText(item);
                    return (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <p className="text-espresso text-sm dark:text-slate-100">
                          <span className="font-semibold">{text.actor}</span>{" "}
                          <span className="text-espresso/75 dark:text-slate-300">
                            {text.verb}
                          </span>
                        </p>
                        <p className="text-espresso/75 mt-0.5 text-xs dark:text-slate-400">
                          {formatRelativeTime(item.createdAt)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <section className="border-espresso/12 bg-ivory rounded-2xl border p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-espresso text-lg font-bold tracking-tight dark:text-white">
                  Needs attention
                </h2>
                <p className="text-espresso/65 text-xs dark:text-slate-400">
                  Actionable items awaiting review
                </p>
              </div>
              <span className="bg-wine/10 text-wine flex h-9 w-9 items-center justify-center rounded-xl">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <ul className="divide-espresso/10 mt-4 divide-y text-sm">
              <AttentionRow
                text={`${data.unassignedInquiries} inquiries have no assigned team member`}
                href="/admin/inquiries"
                linkLabel="Review in Inquiries →"
              />
              <AttentionRow
                text={`${data.mediaAwaitingApproval} media files wait for client approval`}
                href="/admin/gallery"
                linkLabel="Review in Gallery →"
              />
              <AttentionRow
                text={`${data.pendingTestimonials} testimonials wait for approval`}
                href="/admin/testimonials"
                linkLabel="Review in Testimonials →"
              />
              {(data.failedLogins24h ?? 0) > 0 && (
                <AttentionRow
                  text={`${data.failedLogins24h} failed logins or account lockouts in the last 24h`}
                  href="/admin/audit?action=LOGIN_FAILED"
                  linkLabel="Review in Audit Log →"
                />
              )}
            </ul>
          </section>
        </>
      )}

      {data?.role === "CONTENT_ADMIN" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Published services"
              value={data.publishedServices ?? 0}
              sublabel="Live on website"
              accent="wine"
              icon={CheckCircle2}
            />
            <KpiCard
              label="Draft services"
              value={data.draftServices}
              sublabel="Unpublished services"
              accent="indigo"
              icon={FolderKanban}
            />
            <KpiCard
              label="Blog / Resources"
              value={(data.publishedPosts ?? 0) + data.draftPosts}
              sublabel={`${data.draftPosts} drafts awaiting review`}
              accent="amber"
              icon={FileText}
            />
            <KpiCard
              label="Pending testimonials"
              value={data.pendingTestimonials}
              sublabel="Awaiting consent"
              accent="emerald"
              icon={MessageSquareQuote}
            />
          </div>

          {/* Quick Create Actions */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
            <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase dark:text-white">
              Quick Create
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Link
                href="/admin/services?new=1"
                className="bg-wine text-ivory hover:bg-espresso inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-xs transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Service</span>
              </Link>
              <Link
                href="/admin/blog/new"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Blog Post</span>
              </Link>
              <Link
                href="/admin/invitations/templates/new"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Template</span>
              </Link>
              <Link
                href="/admin/seo"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
              >
                <span>Review SEO</span>
              </Link>
            </div>
          </section>

          {/* Missing Translation & Missing SEO Warning Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              href="/admin/services"
              className="border-l-orange flex items-start gap-3.5 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800"
            >
              <AlertTriangle
                className="text-orange mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Missing translation
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  {data.missingTranslations ?? 0} content items are missing EN,
                  አማርኛ, or Afaan Oromoo translations.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/seo"
              className="border-l-orange flex items-start gap-3.5 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800"
            >
              <AlertTriangle
                className="text-orange mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Missing SEO
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  {data.missingSeo ?? 0} resource entries are missing SEO titles
                  or meta descriptions.
                </p>
              </div>
            </Link>
          </div>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Needs attention
            </h2>
            <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-700/70">
              <AttentionRow
                text={`${data.draftServices} draft services awaiting publishing`}
                href="/admin/services"
                linkLabel="Review in Services →"
              />
              <AttentionRow
                text={`${data.draftPosts} draft blog & resource guides`}
                href="/admin/blog"
                linkLabel="Review in Blog →"
              />
              <AttentionRow
                text={`${data.pendingTestimonials} testimonials awaiting approval`}
                href="/admin/testimonials"
                linkLabel="Review in Testimonials →"
              />
            </ul>
          </section>
        </>
      )}

      {data?.role === "PORTFOLIO_MANAGER" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Published projects"
              value={data.publishedProjects}
              sublabel="Visible on public site"
              accent="emerald"
              icon={CheckCircle2}
            />
            <KpiCard
              label="Draft projects"
              value={data.draftProjects}
              sublabel="In preparation"
              accent="indigo"
              icon={FolderKanban}
            />
            <KpiCard
              label="Awaiting permission"
              value={data.projectsAwaitingPermission}
              sublabel="clientPermissionGranted = false"
              accent="amber"
              icon={ShieldCheck}
            />
            <KpiCard
              label="Media awaiting approval"
              value={data.mediaAwaitingApproval}
              sublabel="clientApproved = false"
              accent="wine"
              icon={ImageIcon}
            />
          </div>
          {/* Portfolio Manager Alerts */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              href="/admin/gallery"
              className="border-l-orange flex items-start gap-3.5 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800"
            >
              <AlertTriangle
                className="text-orange mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Missing alt text
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  Review gallery media to ensure EN, አማርኛ, and Afaan Oromoo alt
                  text is complete.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/portfolio"
              className="border-l-orange flex items-start gap-3.5 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800"
            >
              <AlertTriangle
                className="text-orange mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Client permission required
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  {data.projectsAwaitingPermission} projects and{" "}
                  {data.mediaAwaitingApproval} media items await written client
                  approval.
                </p>
              </div>
            </Link>
          </div>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Needs attention
            </h2>
            <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-700/70">
              <AttentionRow
                text={`${data.projectsAwaitingPermission} portfolio projects wait for client permission`}
                href="/admin/portfolio"
                linkLabel="Review in Portfolio →"
              />
              <AttentionRow
                text={`${data.mediaAwaitingApproval} media files wait for client approval`}
                href="/admin/gallery"
                linkLabel="Review in Gallery →"
              />
            </ul>
          </section>
        </>
      )}

      {data?.role === "INQUIRY_MANAGER" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="New inquiries"
              value={data.newInquiries}
              sublabel={`${data.unassignedInquiries} unassigned`}
              accent="wine"
              topLine="wine"
              icon={Inbox}
            />
            <KpiCard
              label="Consultation scheduled"
              value={data.byStatus.CONSULTATION_SCHEDULED ?? 0}
              sublabel="Upcoming consultations"
              accent="indigo"
              icon={Users}
            />
            <KpiCard
              label="Proposal sent"
              value={data.byStatus.PROPOSAL_SENT ?? 0}
              sublabel="Awaiting confirmation"
              accent="amber"
              icon={FileText}
            />
            <KpiCard
              label="Confirmed events"
              value={data.byStatus.CONFIRMED ?? 0}
              sublabel="Active bookings"
              accent="emerald"
              icon={CheckCircle2}
            />
          </div>

          <div className="border-l-orange flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
            <div className="flex items-start gap-3">
              <span className="bg-orange/15 text-orange mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Follow-ups due
                </h2>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">
                  {data.followUpsDue ??
                    data.newInquiries +
                      (data.byStatus.CONTACTED ?? 0) +
                      (data.byStatus.PROPOSAL_SENT ?? 0)}{" "}
                  open inquiries awaiting response or proposal follow-up (
                  {data.unassignedInquiries} unassigned)
                </p>
              </div>
            </div>
            <Link
              href="/admin/inquiries"
              className="text-wine text-sm font-semibold underline-offset-4 hover:underline"
            >
              Review follow-ups →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Inquiry pipeline
              </h2>
              <InquiryPipelineBars byStatus={data.byStatus} />
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Upcoming events
                </h2>
                <Link
                  href="/admin/inquiries"
                  className="text-wine text-xs font-semibold underline-offset-4 hover:underline"
                >
                  All inquiries →
                </Link>
              </div>
              {data.upcomingEvents && data.upcomingEvents.length > 0 ? (
                <ul className="divide-espresso/10 mt-4 divide-y">
                  {data.upcomingEvents.map((ev) => {
                    const formattedDate = ev.eventDate
                      ? new Date(ev.eventDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "TBD";
                    return (
                      <li
                        key={ev.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="border-l-gold min-w-0 border-l-2 pl-3">
                          <p className="text-espresso truncate text-sm font-semibold dark:text-white">
                            {ev.fullName}
                          </p>
                          <p className="text-espresso/70 truncate text-xs dark:text-slate-300">
                            {ev.eventType || "Orthodox Celebration"} ·{" "}
                            {ev.status.replace(/_/g, " ")}
                          </p>
                        </div>
                        <span className="bg-gold text-espresso inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums">
                          <Calendar
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          {formattedDate}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-espresso/70 mt-4 text-sm dark:text-slate-300">
                  No upcoming dated inquiries scheduled yet.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

const KPI_ACCENTS = {
  wine: {
    value: "text-espresso",
    iconBox: "bg-wine/10 text-wine",
  },
  emerald: {
    value: "text-espresso",
    iconBox: "bg-gold/15 text-espresso",
  },
  indigo: {
    value: "text-espresso",
    iconBox: "bg-espresso/10 text-espresso",
  },
  amber: {
    value: "text-espresso",
    iconBox: "bg-orange/15 text-espresso",
  },
} as const;

function KpiCard({
  label,
  value,
  sublabel,
  accent,
  icon: Icon,
}: {
  label: string;
  value: number;
  sublabel: string;
  accent: keyof typeof KPI_ACCENTS;
  topLine?: "gold" | "wine";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const styles = KPI_ACCENTS[accent];
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-slate-700/80 dark:bg-slate-800">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-slate-400">
          {label}
        </p>
        <p className="mt-2 text-[28px] leading-none font-bold tracking-tight text-slate-900 sm:text-[32px] dark:text-white">
          {value}
        </p>
        <p className="mt-2.5 truncate text-xs text-slate-500 dark:text-slate-400">
          {sublabel}
        </p>
      </div>
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          styles.iconBox
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    </div>
  );
}

const PIPELINE_SERIES_COLORS = [
  "bg-wine",
  "bg-wine",
  "bg-wine",
  "bg-espresso",
  "bg-espresso",
  "bg-gold",
  "bg-orange",
];

function InquiryPipelineBars({
  byStatus,
}: {
  byStatus: Record<string, number>;
}) {
  const { t } = useAdminI18n();
  const maxVal = Math.max(1, ...PIPELINE_ROWS.map((r) => byStatus[r.key] ?? 0));

  return (
    <div className="mt-5 space-y-3.5">
      {PIPELINE_ROWS.map((row, idx) => {
        const count = byStatus[row.key] ?? 0;
        const pct =
          count === 0 ? 0 : Math.max(6, Math.round((count / maxVal) * 100));
        const barColor = PIPELINE_SERIES_COLORS[idx] ?? "bg-espresso";
        return (
          <div
            key={row.key}
            className="grid grid-cols-[11rem_1fr_2.5rem] items-center gap-3 text-sm"
          >
            <span className="text-espresso truncate font-medium dark:text-slate-200">
              {t(`status.${row.key}`, row.label)}
            </span>
            <div className="border-espresso/25 bg-ivory h-2.5 w-full overflow-hidden rounded-full border dark:border-slate-600 dark:bg-slate-900">
              {pct > 0 && (
                <div
                  className={cn("h-full rounded-full", barColor)}
                  style={{ width: `${pct}%` }}
                />
              )}
            </div>
            <span className="text-espresso text-right font-bold tabular-nums dark:text-white">
              {count}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function AttentionRow({
  text,
  href,
  linkLabel,
}: {
  text: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
      <span className="text-slate-700">{text}</span>
      <Link
        href={href}
        className="text-royal-wine font-semibold underline-offset-4 hover:underline"
      >
        {linkLabel}
      </Link>
    </li>
  );
}

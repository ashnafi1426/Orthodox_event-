"use client";

import * as React from "react";
import Link from "next/link";
import type { AdminRole } from "@/generated/prisma/client";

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
  draftPosts: number;
  totalDrafts: number;
  pendingTestimonials: number;
};

type PortfolioManagerData = {
  role: "PORTFOLIO_MANAGER";
  publishedProjects: number;
  draftProjects: number;
  projectsAwaitingPermission: number;
  mediaAwaitingApproval: number;
};

type InquiryManagerData = {
  role: "INQUIRY_MANAGER";
  newInquiries: number;
  unassignedInquiries: number;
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

const ROLE_BADGE_LABELS: Record<
  AdminRole,
  { badge: string; subtitle: string }
> = {
  SUPER_ADMIN: {
    badge: "Super Administrator",
    subtitle: "Whole-system overview",
  },
  CONTENT_ADMIN: {
    badge: "Content Administrator",
    subtitle: "Pages, services, resources & testimonials overview",
  },
  PORTFOLIO_MANAGER: {
    badge: "Portfolio Manager",
    subtitle: "Portfolio projects & media approval overview",
  },
  INQUIRY_MANAGER: {
    badge: "Inquiry Manager",
    subtitle: "Client inquiries & consultation pipeline",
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
  const [data, setData] = React.useState<WidgetPayload | null>(null);
  const [error, setError] = React.useState<string | null>(null);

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
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load widget"
          );
        }
      });
    return () => {
      active = false;
    };
  }, [role]);

  const roleMeta = ROLE_BADGE_LABELS[role];

  return (
    <div className="space-y-6">
      {/* Header Row matching editorial mockup */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            Dashboard
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            {roleMeta.subtitle}
          </p>
        </div>
        <span className="bg-dark-espresso text-warm-ivory inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium">
          {roleMeta.badge}
        </span>
      </div>

      {error && (
        <div className="border-royal-wine/30 bg-warm-ivory-soft text-royal-wine rounded-xl border p-4 text-sm">
          {error}
        </div>
      )}

      {!data && !error && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="border-warm-ivory-border bg-warm-ivory-soft h-32 animate-pulse rounded-xl border p-6"
            />
          ))}
        </div>
      )}

      {data?.role === "SUPER_ADMIN" && (
        <>
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="New inquiries"
              value={data.newInquiries}
              sublabel={`${data.unassignedInquiries} unassigned`}
            />
            <KpiCard
              label="Published pages"
              value={data.publishedPages}
              sublabel={`${data.draftPages} drafts`}
            />
            <KpiCard
              label="Portfolio projects"
              value={data.publishedPortfolios}
              sublabel={`${data.mediaAwaitingApproval} media awaiting approval`}
            />
            <KpiCard
              label="Active users"
              value={data.activeUsers}
              sublabel={
                (data.failedLogins24h ?? 0) > 0
                  ? `${data.failedLogins24h} security alerts (24h)`
                  : "Across 4 admin roles"
              }
            />
          </div>

          {/* Middle 2-Column Row: Inquiry Pipeline + Recent Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6 lg:col-span-7">
              <h2 className="text-dark-espresso font-serif text-xl font-medium">
                Inquiry pipeline
              </h2>
              <InquiryPipelineBars byStatus={data.byStatus} />
            </section>

            <section className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6 lg:col-span-5">
              <h2 className="text-dark-espresso font-serif text-xl font-medium">
                Recent activity
              </h2>
              {data.recentActivity.length === 0 ? (
                <p className="text-dark-espresso-muted mt-4 text-sm">
                  No recent activity recorded yet.
                </p>
              ) : (
                <ul className="divide-warm-ivory-border mt-4 divide-y">
                  {data.recentActivity.map((item) => {
                    const text = formatActivityText(item);
                    return (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <p className="text-dark-espresso text-sm">
                          <span className="font-semibold">{text.actor}</span>{" "}
                          {text.verb}
                        </p>
                        <p className="text-dark-espresso-muted mt-0.5 text-xs">
                          {formatRelativeTime(item.createdAt)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* Bottom Full-Width Needs Attention Card */}
          <section className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6">
            <h2 className="text-dark-espresso font-serif text-xl font-medium">
              Needs attention
            </h2>
            <ul className="divide-warm-ivory-border mt-4 divide-y text-sm">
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
              label="Draft pages"
              value={data.draftPages}
              sublabel="Ready for review"
            />
            <KpiCard
              label="Draft services"
              value={data.draftServices}
              sublabel="Unpublished services"
            />
            <KpiCard
              label="Draft blog posts"
              value={data.draftPosts}
              sublabel="Resources & guides"
            />
            <KpiCard
              label="Pending testimonials"
              value={data.pendingTestimonials}
              sublabel="Awaiting consent/approval"
            />
          </div>
          <section className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6">
            <h2 className="text-dark-espresso font-serif text-xl font-medium">
              Needs attention
            </h2>
            <ul className="divide-warm-ivory-border mt-4 divide-y text-sm">
              <AttentionRow
                text={`${data.totalDrafts} draft content items awaiting publishing`}
                href="/admin/pages"
                linkLabel="Review in Pages →"
              />
              <AttentionRow
                text={`${data.pendingTestimonials} testimonials wait for approval`}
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
            />
            <KpiCard
              label="Draft projects"
              value={data.draftProjects}
              sublabel="In preparation"
            />
            <KpiCard
              label="Awaiting permission"
              value={data.projectsAwaitingPermission}
              sublabel="clientPermissionGranted = false"
            />
            <KpiCard
              label="Media awaiting approval"
              value={data.mediaAwaitingApproval}
              sublabel="clientApproved = false"
            />
          </div>
          <section className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6">
            <h2 className="text-dark-espresso font-serif text-xl font-medium">
              Needs attention
            </h2>
            <ul className="divide-warm-ivory-border mt-4 divide-y text-sm">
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
            />
            <KpiCard
              label="Consultation scheduled"
              value={data.byStatus.CONSULTATION_SCHEDULED ?? 0}
              sublabel="Upcoming consultations"
            />
            <KpiCard
              label="Proposal sent"
              value={data.byStatus.PROPOSAL_SENT ?? 0}
              sublabel="Awaiting confirmation"
            />
            <KpiCard
              label="Confirmed events"
              value={data.byStatus.CONFIRMED ?? 0}
              sublabel="Active bookings"
            />
          </div>
          <section className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6">
            <h2 className="text-dark-espresso font-serif text-xl font-medium">
              Inquiry pipeline
            </h2>
            <InquiryPipelineBars byStatus={data.byStatus} />
          </section>
        </>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: number;
  sublabel: string;
}) {
  return (
    <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6">
      <p className="text-dark-espresso-muted text-xs font-medium">{label}</p>
      <p className="text-dark-espresso mt-3 font-serif text-4xl font-medium">
        {value}
      </p>
      <p className="text-dark-espresso-muted mt-2 text-xs">{sublabel}</p>
    </div>
  );
}

function InquiryPipelineBars({
  byStatus,
}: {
  byStatus: Record<string, number>;
}) {
  const maxVal = Math.max(1, ...PIPELINE_ROWS.map((r) => byStatus[r.key] ?? 0));

  return (
    <div className="mt-5 space-y-3.5">
      {PIPELINE_ROWS.map((row) => {
        const count = byStatus[row.key] ?? 0;
        const pct =
          count === 0 ? 0 : Math.max(6, Math.round((count / maxVal) * 100));
        return (
          <div
            key={row.key}
            className="grid grid-cols-[11rem_1fr_2.5rem] items-center gap-3 text-sm"
          >
            <span className="text-dark-espresso truncate">{row.label}</span>
            <div className="bg-warm-ivory-muted h-3 w-full overflow-hidden rounded-full">
              {pct > 0 && (
                <div
                  className={
                    row.muted
                      ? "bg-dark-espresso-muted/60 h-full rounded-full"
                      : "bg-royal-wine h-full rounded-full"
                  }
                  style={{ width: `${pct}%` }}
                />
              )}
            </div>
            <span className="text-dark-espresso text-right font-semibold">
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
      <span className="text-dark-espresso">{text}</span>
      <Link
        href={href}
        className="text-royal-wine font-medium underline-offset-4 hover:underline"
      >
        {linkLabel}
      </Link>
    </li>
  );
}

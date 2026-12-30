import Link from "next/link";
import {
  CalendarCheck2,
  CalendarHeart,
  CheckCircle2,
  Download,
  Inbox,
  MessageCircle,
} from "lucide-react";
import { db } from "@/lib/db";
import { toWhatsAppNumber } from "@/lib/phone";
import { requireAdminPage } from "@/modules/auth/guard";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import {
  RoleDashboardHeaderCard,
  RoleKpiCard,
  type KpiAccent,
} from "@/components/admin/DashboardRolePrimitives";

const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  am: "አማርኛ",
  om: "Afaan Oromoo",
};

function statusBadgeVariant(status: string): "wine" | "gold" | "neutral" {
  if (status === "NEW") return "wine";
  if (status === "CONFIRMED" || status === "CONSULTATION_SCHEDULED") {
    return "gold";
  }
  return "neutral";
}

export default async function InquiryManagerDashboardPage() {
  const { authorized } = await requireAdminPage("read", "inquiries");
  if (!authorized) {
    return <ForbiddenView />;
  }
  const { locale, t } = await getServerAdminI18n();

  const [
    newCount,
    scheduledCount,
    pendingOrdersCount,
    confirmedCount,
    recentInquiries,
    recentOrders,
  ] = await Promise.all([
    db.inquiry.count({ where: { status: "NEW", deletedAt: null } }),
    db.inquiry.count({
      where: { status: "CONSULTATION_SCHEDULED", deletedAt: null },
    }),
    db.invitationOrder.count({
      where: {
        status: { in: ["NEW", "IN_DESIGN", "PROOF_SENT"] },
        deletedAt: null,
      },
    }),
    db.inquiry.count({ where: { status: "CONFIRMED", deletedAt: null } }),
    db.inquiry.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    db.invitationOrder.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        template: { include: { translations: true } },
      },
    }),
  ]);

  const kpis: Array<{
    label: string;
    value: number;
    hint: string;
    href: string;
    accent: KpiAccent;
    icon: typeof Inbox;
  }> = [
    {
      label: "New Consultations",
      value: newCount,
      hint: "Awaiting response",
      href: "/admin/inquiries?status=NEW",
      accent: "wine",
      icon: Inbox,
    },
    {
      label: "Scheduled Meetings",
      value: scheduledCount,
      hint: "Consultations booked",
      href: "/admin/inquiries?status=CONSULTATION_SCHEDULED",
      accent: "indigo",
      icon: CalendarCheck2,
    },
    {
      label: "Digital Invite Orders",
      value: pendingOrdersCount,
      hint: "In progress",
      href: "/admin/invitations?tab=orders",
      accent: "amber",
      icon: CalendarHeart,
    },
    {
      label: "Confirmed Events",
      value: confirmedCount,
      hint: "Confirmed bookings",
      href: "/admin/inquiries?status=CONFIRMED",
      accent: "emerald",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title={t(
          "dash.inquiryMgrTitle",
          "Consultation Requests & Client Leads"
        )}
        roleBadge={t("role.INQUIRY_MANAGER.short", "Inquiry Mgr")}
        subtitle={t(
          "dash.inquiryMgrSubtitle",
          "Track incoming consultations, assign staff, follow up via WhatsApp, and manage invitation orders."
        )}
        actions={
          <>
            <a
              href="/api/admin/inquiries/export"
              download
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t("inq.exportCsv", "Export CSV")}</span>
            </a>
            <Link
              href="/admin/inquiries"
              className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <Inbox className="h-4 w-4" aria-hidden="true" />
              <span>All Inquiries</span>
            </Link>
          </>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((card) => (
          <RoleKpiCard key={card.label} {...card} />
        ))}
      </div>

      {/* Incoming Client Inquiries */}
      <section className="border-warm-ivory-border border-t-antique-gold bg-warm-ivory-soft overflow-hidden rounded-xl border border-t-2 shadow-xs">
        <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-4 border-b px-6 py-5">
          <div>
            <h2 className="font-heading text-dark-espresso text-2xl font-medium">
              Incoming Client Inquiries
            </h2>
            <p className="text-dark-espresso-muted mt-0.5 text-xs">
              Review consultation requests, update lead status, or follow up via
              WhatsApp
            </p>
          </div>
          <Link
            href="/admin/inquiries"
            className="text-royal-wine text-xs font-medium hover:underline"
          >
            Filter &amp; Search All →
          </Link>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
            <thead className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted border-b text-xs font-semibold tracking-wider uppercase">
              <tr>
                <th className="px-6 py-3.5">Client Name</th>
                <th className="px-4 py-3.5">Event Type</th>
                <th className="px-4 py-3.5">Event Date</th>
                <th className="px-4 py-3.5">Preferred Language</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-warm-ivory-border/70 divide-y">
              {recentInquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-dark-espresso-muted px-6 py-8 text-center text-sm"
                  >
                    No inquiries submitted yet.
                  </td>
                </tr>
              ) : (
                recentInquiries.map((inq) => {
                  const cleanPhone = toWhatsAppNumber(inq.phone);
                  return (
                    <tr key={inq.id} className="hover:bg-warm-ivory/60">
                      <td className="text-dark-espresso px-6 py-4 font-medium">
                        {inq.fullName}
                      </td>
                      <td className="text-dark-espresso-muted px-4 py-4">
                        {inq.eventType || inq.type}
                      </td>
                      <td className="text-dark-espresso-muted px-4 py-4 text-xs">
                        {inq.eventDate
                          ? inq.eventDate.toISOString().slice(0, 10)
                          : "TBD"}
                      </td>
                      <td className="text-dark-espresso px-4 py-4 text-xs">
                        {LOCALE_LABELS[inq.locale] ?? inq.locale}
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={statusBadgeVariant(inq.status)}>
                          {inq.status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {cleanPhone && (
                            <a
                              href={`https://wa.me/${cleanPhone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={buttonClasses({
                                variant: "secondary",
                                className:
                                  "min-h-9 gap-1.5 px-3 py-1.5 text-xs",
                              })}
                            >
                              <MessageCircle
                                className="text-royal-wine h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>WhatsApp</span>
                            </a>
                          )}
                          <Link
                            href={`/admin/inquiries/${inq.id}`}
                            className={buttonClasses({
                              variant: "primary",
                              className: "min-h-9 px-3 py-1.5 text-xs",
                            })}
                          >
                            Manage
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Digital Invitation Orders */}
      <section className="border-warm-ivory-border border-t-antique-gold bg-warm-ivory-soft overflow-hidden rounded-xl border border-t-2 shadow-xs">
        <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-4 border-b px-6 py-5">
          <div className="flex items-center gap-2.5">
            <CalendarHeart
              className="text-royal-wine h-5 w-5"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-heading text-dark-espresso text-2xl font-medium">
                Digital Invitation Orders
              </h2>
              <p className="text-dark-espresso-muted text-xs">
                Recent client customization requests
              </p>
            </div>
          </div>
          <Link
            href="/admin/invitations?tab=orders"
            className="text-royal-wine text-xs font-medium hover:underline"
          >
            All Invitation Orders →
          </Link>
        </div>

        <div className="divide-warm-ivory-border/70 divide-y">
          {recentOrders.length === 0 ? (
            <p className="text-dark-espresso-muted p-6 text-sm">
              No invitation orders yet.
            </p>
          ) : (
            recentOrders.map((order) => {
              const tplTitle = pickLocalizedField(
                order.template.translations,
                locale,
                (x) => x.title,
                order.template.slug
              );
              return (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 text-sm"
                >
                  <div>
                    <p className="text-dark-espresso font-medium">
                      {order.clientName}
                    </p>
                    <p className="text-dark-espresso-muted text-xs">
                      Template: {tplTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="gold">
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                    <Link
                      href={`/admin/invitations/orders/${order.id}`}
                      className={buttonClasses({
                        variant: "secondary",
                        className: "min-h-9 px-3 py-1.5 text-xs",
                      })}
                    >
                      View Order
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

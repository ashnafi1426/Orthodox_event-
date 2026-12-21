import Link from "next/link";
import { CalendarHeart, Download, Inbox, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ForbiddenView } from "@/components/admin/ForbiddenView";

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

  const [
    newCount,
    scheduledCount,
    pendingOrdersCount,
    confirmedCount,
    recentInquiries,
    recentOrders,
  ] = await Promise.all([
    db.inquiry.count({ where: { status: "NEW" } }),
    db.inquiry.count({ where: { status: "CONSULTATION_SCHEDULED" } }),
    db.invitationOrder.count({
      where: { status: { in: ["NEW", "IN_DESIGN", "PROOF_SENT"] } },
    }),
    db.inquiry.count({ where: { status: "CONFIRMED" } }),
    db.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    db.invitationOrder.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        template: { include: { translations: true } },
      },
    }),
  ]);

  const kpis = [
    {
      label: "New Consultations",
      value: newCount,
      hint: "Awaiting response",
      href: "/admin/inquiries?status=NEW",
    },
    {
      label: "Scheduled Meetings",
      value: scheduledCount,
      hint: "Consultations booked",
      href: "/admin/inquiries?status=CONSULTATION_SCHEDULED",
    },
    {
      label: "Digital Invite Orders",
      value: pendingOrdersCount,
      hint: "In progress",
      href: "/admin/invitations",
    },
    {
      label: "Confirmed Events",
      value: confirmedCount,
      hint: "Confirmed bookings",
      href: "/admin/inquiries?status=CONFIRMED",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
            Inquiry Manager / Consultation Requests
          </p>
          <h1 className="font-heading text-dark-espresso mt-1 text-3xl font-medium sm:text-4xl">
            Consultation Requests &amp; Client Leads
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/api/admin/inquiries/export"
            download
            className={buttonClasses({
              variant: "secondary",
              className: "gap-1.5",
            })}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </a>
          <Link
            href="/admin/inquiries"
            className={buttonClasses({
              variant: "primary",
              className: "gap-1.5",
            })}
          >
            <Inbox className="h-4 w-4" aria-hidden="true" />
            <span>All Inquiries</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="border-warm-ivory-border bg-warm-ivory-soft hover:border-antique-gold rounded-xl border p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-dark-espresso-muted text-xs font-medium">
              {card.label}
            </p>
            <p className="font-heading text-dark-espresso mt-3 text-4xl font-semibold">
              {card.value}
            </p>
            <p className="text-dark-espresso-muted mt-1 text-xs">{card.hint}</p>
          </Link>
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

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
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
                  const cleanPhone = (inq.phone ?? "").replace(/[^\d]/g, "");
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
            href="/admin/invitations"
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
              const tplTitle =
                order.template.translations.find((t) => t.locale === "en")
                  ?.title ?? order.template.slug;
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

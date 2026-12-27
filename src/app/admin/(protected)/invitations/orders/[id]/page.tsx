import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toWhatsAppNumber } from "@/lib/phone";
import {
  hasDbPermission,
  listStaffWhoCan,
  requireAdminPage,
} from "@/modules/auth/guard";
import type { AttachedOrderFile } from "@/modules/invitations/schema";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  InvitationOrderDetailManager,
  type OrderNote,
} from "@/components/admin/invitations/InvitationOrderDetailManager";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { CopyLinkButton } from "@/components/admin/invitations/CopyLinkButton";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function AdminInvitationOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized, user } = await requireAdminPage(
    "read",
    "invitation_orders"
  );
  if (!authorized) return <ForbiddenView />;
  const { id } = await params;

  const [order, staff, canUpdate, canAssign] = await Promise.all([
    db.invitationOrder.findUnique({
      where: { id },
      include: {
        template: { include: { translations: true } },
        assignedTo: { select: { id: true, name: true } },
        invitations: {
          where: { deletedAt: null },
          take: 1,
          include: { _count: { select: { rsvps: true } } },
        },
      },
    }),
    listStaffWhoCan("invitation_orders", "read"),
    hasDbPermission(user, "invitation_orders", "update"),
    hasDbPermission(user, "invitation_orders", "assign"),
  ]);

  if (!order || order.deletedAt) {
    notFound();
  }

  const tplTitle =
    order.template.translations.find((t) => t.locale === "en")?.title ??
    order.template.slug;

  const attachedFiles = Array.isArray(order.attachedFiles)
    ? (order.attachedFiles as AttachedOrderFile[])
    : [];

  const notes = Array.isArray(order.internalNotes)
    ? (order.internalNotes as unknown as OrderNote[])
    : [];

  const invitation = order.invitations[0];
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const invitationUrl = invitation
    ? `${siteUrl}/${invitation.locale}/invite/${invitation.slug}`
    : "";
  const whatsapp = toWhatsAppNumber(order.phone);

  // Keep the current person visible even if their role changed later.
  const staffOptions =
    order.assignedTo && !staff.some((s) => s.id === order.assignedToId)
      ? [...staff, order.assignedTo]
      : staff;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso text-2xl font-semibold">
            Invitation Order: {order.clientName}
          </h1>
          <p className="text-dark-espresso-muted text-sm">
            Template: {tplTitle}
          </p>
        </div>
        <Link
          href="/admin/invitations?tab=orders"
          className="text-royal-wine text-sm font-medium hover:underline"
        >
          Back to Orders
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
            <h2 className="text-dark-espresso text-lg font-medium">
              Client Request Details
            </h2>
            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-dark-espresso-muted text-xs font-semibold uppercase">
                  Email
                </dt>
                <dd>{order.email}</dd>
              </div>
              <div>
                <dt className="text-dark-espresso-muted text-xs font-semibold uppercase">
                  Phone
                </dt>
                <dd>{order.phone}</dd>
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                {order.phone && (
                  <>
                    <a
                      href={`tel:${order.phone}`}
                      className="border-espresso/25 text-espresso hover:bg-espresso/5 inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-espresso/25 text-espresso hover:bg-espresso/5 inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                    >
                      <MessageCircle
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>WhatsApp</span>
                    </a>
                  </>
                )}
                {order.email && (
                  <a
                    href={`mailto:${order.email}`}
                    className="border-espresso/25 text-espresso hover:bg-espresso/5 inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                )}
              </div>
              <div>
                <dt className="text-dark-espresso-muted text-xs font-semibold uppercase">
                  Event Date
                </dt>
                <dd>
                  {order.eventDate
                    ? order.eventDate.toISOString().slice(0, 10)
                    : "Not specified"}
                </dd>
              </div>
              <div>
                <dt className="text-dark-espresso-muted text-xs font-semibold uppercase">
                  Preferred Languages
                </dt>
                <dd className="mt-1 flex flex-wrap gap-1">
                  {order.preferredLocales.map((l) => (
                    <Badge key={l} variant="gold">
                      {l.toUpperCase()}
                    </Badge>
                  ))}
                </dd>
              </div>
            </dl>

            {order.customizationNotes && (
              <div className="border-warm-ivory-border border-t pt-4">
                <p className="text-dark-espresso-muted text-xs font-semibold uppercase">
                  Customization Notes
                </p>
                <p className="mt-1 text-sm whitespace-pre-wrap">
                  {order.customizationNotes}
                </p>
              </div>
            )}
          </div>

          <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-3 rounded-sm border p-6">
            <h2 className="text-dark-espresso text-lg font-medium">
              Attached Client Files ({attachedFiles.length})
            </h2>
            {attachedFiles.length === 0 ? (
              <p className="text-dark-espresso-muted text-xs">
                No couple or family photos were attached.
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {attachedFiles.map((file, idx) => (
                  <li
                    key={`${file.url}-${idx}`}
                    className="border-warm-ivory-border bg-warm-ivory overflow-hidden rounded-sm border p-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={file.url}
                      alt={file.fileName}
                      className="aspect-[4/3] w-full rounded-sm object-cover"
                    />
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-royal-wine mt-2 block truncate text-xs font-medium hover:underline"
                    >
                      {file.fileName}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-3 rounded-sm border p-6">
            <h2 className="text-dark-espresso text-lg font-medium">
              Invitation Link
            </h2>
            {invitation ? (
              <>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge
                    variant={
                      invitation.status === "PUBLISHED" ? "wine" : "neutral"
                    }
                  >
                    {invitation.status}
                  </Badge>
                  <span>{invitation._count.rsvps} guest replies</span>
                </div>
                <p className="font-mono text-xs break-all">{invitationUrl}</p>
                {invitation.status !== "PUBLISHED" && (
                  <p className="text-dark-espresso-muted text-sm">
                    Guests cannot open this link until the invitation is
                    published.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <CopyLinkButton url={invitationUrl} />
                  <Link
                    href={`/admin/invitations/editor/${invitation.id}`}
                    className={buttonClasses({ variant: "secondary" })}
                  >
                    Edit &amp; Guest Replies
                  </Link>
                  {whatsapp && invitation.status === "PUBLISHED" && (
                    <a
                      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(invitationUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses({ variant: "secondary" })}
                    >
                      Send by WhatsApp
                    </a>
                  )}
                </div>
              </>
            ) : (
              <p className="text-dark-espresso-muted text-sm">
                No invitation yet. Click &quot;Create Invitation from
                Order&quot; to make one with its own private link.
              </p>
            )}
          </section>

          <InvitationOrderDetailManager
            orderId={order.id}
            currentStatus={order.status}
            assignedToId={order.assignedToId}
            staffOptions={staffOptions}
            canUpdate={canUpdate}
            canAssign={canAssign}
            notes={notes}
            existingInvitationId={invitation?.id ?? null}
          />
        </div>
      </div>
    </div>
  );
}

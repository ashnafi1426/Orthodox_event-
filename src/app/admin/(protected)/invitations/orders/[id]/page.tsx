import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import type { AttachedOrderFile } from "@/modules/invitations/schema";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  InvitationOrderDetailManager,
  type OrderNote,
} from "@/components/admin/invitations/InvitationOrderDetailManager";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function AdminInvitationOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "invitation_orders");
  if (!authorized) return <ForbiddenView />;
  const { id } = await params;

  const [order, staff] = await Promise.all([
    db.invitationOrder.findUnique({
      where: { id },
      include: {
        template: { include: { translations: true } },
        invitations: { where: { deletedAt: null }, take: 1 },
      },
    }),
    db.adminUser.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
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

        <div className="lg:col-span-6">
          <InvitationOrderDetailManager
            orderId={order.id}
            currentStatus={order.status}
            assignedToId={order.assignedToId}
            staffOptions={staff}
            notes={notes}
            existingInvitationId={order.invitations[0]?.id ?? null}
          />
        </div>
      </div>
    </div>
  );
}

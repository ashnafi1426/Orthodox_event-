import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { hasDbPermission, requireAdminPage } from "@/modules/auth/guard";
import type { AppLocale } from "@/modules/i18n/routing";
import {
  parseLayoutConfig,
  type InvitationRenderData,
} from "@/modules/invitations/layout";
import { getInvitationPreviewToken } from "@/modules/invitations/preview";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { AdminRsvpPanel } from "@/components/admin/invitations/AdminRsvpPanel";
import { ClientInvitationEditor } from "@/components/admin/invitations/ClientInvitationEditor";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export async function renderAdminInvitationEditor(id: string) {
  const { authorized, user } = await requireAdminPage("read", "invitations");
  if (!authorized) return <ForbiddenView />;

  // Guest replies and owner contact details are for staff who handle clients.
  const canSeeClientData = await hasDbPermission(
    user,
    "invitation_orders",
    "read"
  );

  const [invitation, templates, media] = await Promise.all([
    db.invitation.findUnique({
      where: { id },
      include: {
        rsvps: {
          where: canSeeClientData ? {} : { id: { in: [] } },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    db.invitationTemplate.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
    db.mediaAsset.findMany({
      where: { type: "IMAGE", deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 24,
    }),
  ]);

  if (!invitation || invitation.deletedAt) {
    notFound();
  }

  const cfg = (invitation.guestListConfig ?? {}) as {
    markedDuplicateIds?: string[];
  };
  const dupSet = new Set(cfg.markedDuplicateIds ?? []);
  const data = invitation.data as unknown as InvitationRenderData;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso text-2xl font-semibold">
            Invitation Editor: {data.names || invitation.slug}
          </h1>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="wine">{invitation.status}</Badge>
            <Badge variant="gold">{invitation.locale.toUpperCase()}</Badge>
          </div>
        </div>
        <Link
          href="/admin/invitations?tab=client-invitations"
          className="text-royal-wine text-sm font-medium hover:underline"
        >
          Back to Invitations
        </Link>
      </div>

      <ClientInvitationEditor
        invitation={{
          id: invitation.id,
          slug: invitation.slug,
          templateId: invitation.templateId,
          locale: invitation.locale as AppLocale,
          status: invitation.status,
          rsvpEnabled: invitation.rsvpEnabled,
          rsvpDeadline: invitation.rsvpDeadline
            ? invitation.rsvpDeadline.toISOString().slice(0, 10)
            : "",
          expiresAt: invitation.expiresAt
            ? invitation.expiresAt.toISOString().slice(0, 10)
            : "",
          data: canSeeClientData ? data : { ...data, ownerEmail: "" },
        }}
        canSeeClientData={canSeeClientData}
        templates={templates.map((t) => ({
          id: t.id,
          title:
            t.translations.find((tr) => tr.locale === "en")?.title ?? t.slug,
          layoutConfig: parseLayoutConfig(t.layoutConfig),
        }))}
        mediaOptions={media.map((m) => ({
          id: m.id,
          url: m.url,
          label: m.publicId,
        }))}
        siteUrl={siteUrl}
        previewToken={getInvitationPreviewToken(invitation.id)}
      />

      {canSeeClientData && (
        <AdminRsvpPanel
          invitationId={invitation.id}
          rsvps={invitation.rsvps.map((r) => ({
            id: r.id,
            guestName: r.guestName,
            phone: r.phone,
            email: r.email,
            attending: r.attending,
            partySize: r.partySize,
            message: r.message,
            createdAt: r.createdAt.toISOString(),
            isDuplicate: dupSet.has(r.id),
          }))}
        />
      )}
    </div>
  );
}

export default async function AdminInvitationEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return renderAdminInvitationEditor(id);
}

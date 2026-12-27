import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireApiPermission } from "@/modules/auth/guard";
import { buildRsvpCsv } from "@/modules/invitations/client-helpers";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requireApiPermission("invitation_orders", "EXPORT");
  if (!perm.ok) {
    return perm.response;
  }
  const user = perm.user;

  const { id } = await context.params;
  const invitation = await db.invitation.findUnique({
    where: { id },
    include: {
      rsvps: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!invitation || invitation.deletedAt) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const cfg = (invitation.guestListConfig ?? {}) as {
    markedDuplicateIds?: string[];
  };
  const dupSet = new Set(cfg.markedDuplicateIds ?? []);

  const csv = buildRsvpCsv(
    invitation.rsvps.map((r) => ({
      id: r.id,
      guestName: r.guestName,
      attending: r.attending,
      partySize: r.partySize,
      phone: r.phone,
      email: r.email,
      message: r.message,
      isDuplicate: dupSet.has(r.id),
      createdAt: r.createdAt,
    }))
  );

  await writeAuditLog({
    actorId: user.id,
    action: "INVITATION_RSVPS_EXPORTED",
    entity: "Invitation",
    entityId: invitation.id,
    after: { count: invitation.rsvps.length },
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sephelia-rsvps-${invitation.slug}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

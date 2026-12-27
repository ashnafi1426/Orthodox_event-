import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { buildInvitationIcs } from "@/modules/invitations/client-helpers";
import type { InvitationRenderData } from "@/modules/invitations/layout";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const invitation = await db.invitation.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      deletedAt: null,
    },
  });

  if (!invitation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (invitation.expiresAt && invitation.expiresAt < new Date()) {
    return NextResponse.json({ error: "Invitation expired" }, { status: 410 });
  }

  const data = invitation.data as unknown as InvitationRenderData;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const url = `${siteUrl}/${invitation.locale}/invite/${invitation.slug}`;

  const ics = buildInvitationIcs({
    uid: invitation.id,
    title: data.names || "SEPHÉLIA Celebration",
    date: data.date || "",
    time: data.time,
    church: data.church,
    venue: data.venue,
    description: data.message,
    url,
  });

  if (!ics) {
    return NextResponse.json({ error: "No calendar date" }, { status: 404 });
  }

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="sephelia-invite-${invitation.slug}.ics"`,
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

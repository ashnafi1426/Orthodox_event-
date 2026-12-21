import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import {
  generateInvitationQrPng,
  generateInvitationQrSvg,
} from "@/modules/invitations/client-helpers";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requireApiPermission("invitations", "READ");
  if (!perm.ok) {
    return perm.response;
  }

  const { id } = await context.params;
  const invitation = await db.invitation.findUnique({
    where: { id },
  });

  if (!invitation || invitation.deletedAt) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const inviteUrl = `${siteUrl}/${invitation.locale}/invite/${invitation.slug}`;
  const format = request.nextUrl.searchParams.get("format") ?? "svg";

  if (format === "png") {
    const png = await generateInvitationQrPng(inviteUrl);
    return new NextResponse(new Uint8Array(png), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="sephelia-invite-${invitation.slug}.png"`,
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const svg = await generateInvitationQrSvg(inviteUrl);
  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="sephelia-invite-${invitation.slug}.svg"`,
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

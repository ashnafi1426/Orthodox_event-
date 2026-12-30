import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import {
  deleteClientInvitationAction,
  regenerateInvitationSlugAction,
  saveClientInvitationAction,
} from "@/modules/invitations/admin-actions";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requireApiPermission("invitations", "READ");
  if (!perm.ok) return perm.response;

  const { id } = await context.params;
  const invitation = await db.invitation.findUnique({
    where: { id },
    include: {
      template: { include: { translations: true } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!invitation || invitation.deletedAt) {
    return NextResponse.json(
      { error: "Invitation not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ invitation });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body.action === "regenerateSlug") {
    const result = await regenerateInvitationSlugAction(id);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  const result = await saveClientInvitationAction({
    ...(body as Parameters<typeof saveClientInvitationAction>[0]),
    id,
  });
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { id } = await context.params;
  const result = await deleteClientInvitationAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 404 });
}

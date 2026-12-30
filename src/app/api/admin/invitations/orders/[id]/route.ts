import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import {
  addInvitationOrderNoteAction,
  assignInvitationOrderAction,
  createInvitationFromOrderAction,
  deleteInvitationOrderAction,
  updateInvitationOrderStatusAction,
} from "@/modules/invitations/admin-actions";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requireApiPermission("invitation_orders", "READ");
  if (!perm.ok) return perm.response;

  const { id } = await context.params;
  const order = await db.invitationOrder.findUnique({
    where: { id },
    include: {
      template: { include: { translations: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
      invitations: { where: { deletedAt: null } },
    },
  });

  if (!order || order.deletedAt) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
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

  const action = body.action as string | undefined;
  let result: { ok: boolean; message?: string; invitationId?: string };

  if (action === "status") {
    result = await updateInvitationOrderStatusAction({
      orderId: id,
      toStatus: String(body.toStatus ?? ""),
      note: typeof body.note === "string" ? body.note : undefined,
    });
  } else if (action === "assign") {
    result = await assignInvitationOrderAction({
      orderId: id,
      assignedToId:
        typeof body.assignedToId === "string" ? body.assignedToId : null,
    });
  } else if (action === "note") {
    result = await addInvitationOrderNoteAction({
      orderId: id,
      note: String(body.note ?? ""),
    });
  } else if (action === "createInvitation") {
    result = await createInvitationFromOrderAction(id);
  } else {
    return NextResponse.json(
      {
        error:
          "Specify action: 'status' | 'assign' | 'note' | 'createInvitation'",
      },
      { status: 400 }
    );
  }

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
  const result = await deleteInvitationOrderAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 404 });
}

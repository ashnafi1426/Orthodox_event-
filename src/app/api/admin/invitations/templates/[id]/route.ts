import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import {
  deleteInvitationTemplateAction,
  reorderInvitationTemplateAction,
  toggleInvitationTemplateActiveAction,
} from "@/modules/invitations/admin-actions";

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

  if (body.action === "toggleActive") {
    const result = await toggleInvitationTemplateActiveAction(
      id,
      Boolean(body.isActive)
    );
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (body.action === "reorder") {
    const result = await reorderInvitationTemplateAction(
      id,
      Number(body.order ?? 0)
    );
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  return NextResponse.json(
    { error: "Specify action: 'toggleActive' | 'reorder'" },
    { status: 400 }
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { id } = await context.params;
  const result = await deleteInvitationTemplateAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 404 });
}

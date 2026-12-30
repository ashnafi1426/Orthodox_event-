import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import {
  addInquiryNoteAction,
  assignInquiryAction,
  deleteInquiryAction,
  sendInquiryReplyAction,
  updateInquiryStatusAction,
} from "@/modules/inquiries/admin-actions";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requireApiPermission("inquiries", "READ");
  if (!perm.ok) return perm.response;

  const { id } = await context.params;
  const inquiry = await db.inquiry.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      notes: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { id: true, name: true } } },
      },
      statusHistory: {
        orderBy: { createdAt: "desc" },
        include: { changedBy: { select: { id: true, name: true } } },
      },
    },
  });

  if (!inquiry || inquiry.deletedAt) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  return NextResponse.json({ inquiry });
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
  let result: { ok: boolean; message?: string };

  if (action === "status") {
    result = await updateInquiryStatusAction({
      inquiryId: id,
      toStatus: String(body.toStatus ?? ""),
      note: typeof body.note === "string" ? body.note : undefined,
    });
  } else if (action === "assign") {
    result = await assignInquiryAction({
      inquiryId: id,
      assignedToId:
        typeof body.assignedToId === "string" ? body.assignedToId : null,
    });
  } else if (action === "note") {
    result = await addInquiryNoteAction({
      inquiryId: id,
      note: String(body.note ?? ""),
    });
  } else if (action === "reply") {
    result = await sendInquiryReplyAction({
      inquiryId: id,
      subject: String(body.subject ?? ""),
      message: String(body.message ?? ""),
    });
  } else {
    return NextResponse.json(
      { error: "Specify action: 'status' | 'assign' | 'note' | 'reply'" },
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
  const result = await deleteInquiryAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 404 });
}

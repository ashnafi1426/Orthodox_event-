import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import { saveInvitationCategoryAction } from "@/modules/invitations/admin-actions";

export async function GET() {
  const perm = await requireApiPermission("invitation_templates", "READ");
  if (!perm.ok) return perm.response;

  const items = await db.invitationCategory.findMany({
    where: { deletedAt: null },
    orderBy: { order: "asc" },
    include: { translations: true },
  });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = await saveInvitationCategoryAction(body);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}

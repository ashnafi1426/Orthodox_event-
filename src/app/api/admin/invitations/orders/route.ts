import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";

export async function GET(request: NextRequest) {
  const perm = await requireApiPermission("invitation_orders", "READ");
  if (!perm.ok) return perm.response;

  const status = request.nextUrl.searchParams.get("status");
  const items = await db.invitationOrder.findMany({
    where: {
      deletedAt: null,
      ...(status && status !== "ALL" ? { status: status as never } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      template: { include: { translations: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ items });
}

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";

export async function GET() {
  const perm = await requireApiPermission("gallery", "READ");
  if (!perm.ok) return perm.response;

  const items = await db.mediaAsset.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ items });
}

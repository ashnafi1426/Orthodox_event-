import { NextResponse, type NextRequest } from "next/server";
import type { InquiryStatus, InquiryType } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireApiPermission } from "@/modules/auth/guard";
import { buildInquiriesCsv } from "@/modules/inquiries/workflow";

export async function GET(request: NextRequest) {
  const perm = await requireApiPermission("inquiries", "EXPORT");
  if (!perm.ok) {
    return perm.response;
  }
  const user = perm.user;

  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim();
  const status = sp.get("status") as InquiryStatus | null;
  const type = sp.get("type") as InquiryType | null;
  const assignedToId = sp.get("assignedToId");
  const dateFrom = sp.get("dateFrom");
  const dateTo = sp.get("dateTo");

  const where = {
    deletedAt: null,
    ...(status && status !== ("ALL" as string) ? { status } : {}),
    ...(type && type !== ("ALL" as string) ? { type } : {}),
    ...(assignedToId ? { assignedToId } : {}),
    ...(dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const rows = await db.inquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const csv = buildInquiriesCsv(rows);

  await writeAuditLog({
    actorId: user.id,
    action: "INQUIRY_EXPORTED",
    entity: "Inquiry",
    entityId: "csv-export",
    after: { count: rows.length },
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sephelia-inquiries-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

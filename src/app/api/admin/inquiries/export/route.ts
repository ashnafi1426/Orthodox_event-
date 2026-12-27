import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireApiPermission } from "@/modules/auth/guard";
import {
  buildInquiryOrderBy,
  buildInquiryWhere,
  parseInquiryFilters,
} from "@/modules/inquiries/filters";
import { buildInquiriesCsv } from "@/modules/inquiries/workflow";

export async function GET(request: NextRequest) {
  const perm = await requireApiPermission("inquiries", "EXPORT");
  if (!perm.ok) {
    return perm.response;
  }
  const user = perm.user;

  const filters = parseInquiryFilters((key) =>
    request.nextUrl.searchParams.get(key)
  );
  const rows = await db.inquiry.findMany({
    where: buildInquiryWhere(filters),
    orderBy: buildInquiryOrderBy(filters.sort),
    include: { assignedTo: { select: { name: true } } },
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
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

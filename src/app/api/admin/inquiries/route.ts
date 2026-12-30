import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import {
  buildInquiryOrderBy,
  buildInquiryWhere,
  parseInquiryFilters,
} from "@/modules/inquiries/filters";

export async function GET(request: NextRequest) {
  const perm = await requireApiPermission("inquiries", "READ");
  if (!perm.ok) return perm.response;

  const sp = request.nextUrl.searchParams;
  const filters = parseInquiryFilters((key) => sp.get(key));
  const page = Math.max(1, Number(sp.get("page") ?? "1") || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number(sp.get("pageSize") ?? "20") || 20)
  );

  const where = buildInquiryWhere(filters);
  const [total, items] = await Promise.all([
    db.inquiry.count({ where }),
    db.inquiry.findMany({
      where,
      orderBy: buildInquiryOrderBy(filters.sort),
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { assignedTo: { select: { id: true, name: true } } },
    }),
  ]);

  return NextResponse.json({ total, page, pageSize, items });
}

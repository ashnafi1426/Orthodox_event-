import Link from "next/link";
import type { InquiryStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import {
  hasDbPermission,
  listStaffWhoCan,
  requireAdminPage,
} from "@/modules/auth/guard";
import {
  buildInquiryOrderBy,
  buildInquiryWhere,
  inquiryFilterQuery,
  parseInquiryFilters,
} from "@/modules/inquiries/filters";
import {
  buildExpiredInquiryWhere,
  getInquiryRetentionDays,
} from "@/modules/inquiries/retention";
import { buttonClasses } from "@/components/ui/Button";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { InquiryRetentionPanel } from "@/components/admin/InquiryRetentionPanel";
import {
  InquiriesWorkbench,
  type InquiryWorkbenchRow,
} from "@/components/admin/InquiriesWorkbench";

const PAGE_SIZE = 10;

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized, user } = await requireAdminPage("read", "inquiries");
  if (!authorized) return <ForbiddenView />;

  const sp = await searchParams;
  const getParam = (key: string) => {
    const value = sp[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const filters = parseInquiryFilters(getParam);
  const where = buildInquiryWhere(filters);
  const total = await db.inquiry.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const requestedPage = Math.floor(Number(getParam("page") ?? "1")) || 1;
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const [
    items,
    groupedStatuses,
    groupedEventTypes,
    staff,
    retentionDays,
    canUpdate,
    canAssign,
    canExport,
    canDelete,
  ] = await Promise.all([
    db.inquiry.findMany({
      where,
      orderBy: buildInquiryOrderBy(filters.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { assignedTo: { select: { id: true, name: true } } },
    }),
    db.inquiry.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    db.inquiry.groupBy({
      by: ["eventType"],
      where: { deletedAt: null },
      _count: { _all: true },
      orderBy: { eventType: "asc" },
    }),
    listStaffWhoCan("inquiries", "read"),
    getInquiryRetentionDays(),
    hasDbPermission(user, "inquiries", "update"),
    hasDbPermission(user, "inquiries", "assign"),
    hasDbPermission(user, "inquiries", "export"),
    hasDbPermission(user, "inquiries", "delete"),
  ]);
  const expiredCount = await db.inquiry.count({
    where: buildExpiredInquiryWhere(retentionDays),
  });

  const statusCounts: Record<InquiryStatus, number> = {
    NEW: 0,
    CONTACTED: 0,
    CONSULTATION_SCHEDULED: 0,
    PROPOSAL_SENT: 0,
    CONFIRMED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };
  let totalAll = 0;
  for (const row of groupedStatuses) {
    statusCounts[row.status] = row._count._all;
    totalAll += row._count._all;
  }

  const rows: InquiryWorkbenchRow[] = items.map((item) => ({
    id: item.id,
    type: item.type,
    fullName: item.fullName,
    email: item.email,
    phone: item.phone,
    eventType: item.eventType,
    eventDate: item.eventDate ? item.eventDate.toISOString() : null,
    preferredVenue: item.preferredVenue,
    eventLocation: item.eventLocation,
    guestCountRange: item.guestCountRange,
    budgetRange: item.budgetRange,
    status: item.status,
    assignedToId: item.assignedToId,
    assignedToName: item.assignedTo?.name ?? null,
  }));

  return (
    <div className="space-y-6">
      <InquiriesWorkbench
        items={rows}
        staff={staff}
        statusCounts={statusCounts}
        totalAll={totalAll}
        filters={filters}
        eventTypes={groupedEventTypes.map((row) => ({
          value: row.eventType,
          count: row._count._all,
        }))}
        exportHref={`/api/admin/inquiries/export${inquiryFilterQuery(filters)}`}
        canUpdate={canUpdate}
        canAssign={canAssign}
        canExport={canExport}
        canDelete={canDelete}
      />

      <nav
        aria-label="Inquiry pages"
        className="text-espresso flex flex-wrap items-center gap-3 text-sm"
      >
        <span>
          Page {page} of {totalPages} ({total} matching)
        </span>
        {page > 1 && (
          <Link
            href={`/admin/inquiries${inquiryFilterQuery(filters, page - 1)}`}
            className={buttonClasses({ variant: "secondary" })}
          >
            Previous
          </Link>
        )}
        {page < totalPages && (
          <Link
            href={`/admin/inquiries${inquiryFilterQuery(filters, page + 1)}`}
            className={buttonClasses({ variant: "secondary" })}
          >
            Next
          </Link>
        )}
      </nav>

      {canUpdate && (
        <InquiryRetentionPanel
          retentionDays={retentionDays}
          expiredCount={expiredCount}
        />
      )}
    </div>
  );
}

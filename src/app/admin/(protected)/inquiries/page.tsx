import type { InquiryStatus, InquiryType } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { can } from "@/modules/auth/permissions";
import { parseListQuery } from "@/modules/content/pagination";
import { saveInquiryRetentionAction } from "@/modules/inquiries/admin-actions";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  InquiriesWorkbench,
  type InquiryWorkbenchRow,
} from "@/components/admin/InquiriesWorkbench";

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized, user } = await requireAdminPage("read", "inquiries");
  if (!authorized) return <ForbiddenView />;

  const sp = await searchParams;
  const query = parseListQuery(
    sp,
    ["createdAt", "eventDate", "status"],
    "createdAt"
  );
  const typeFilter =
    typeof sp.type === "string" ? sp.type.toUpperCase() : "ALL";
  const dateFrom = typeof sp.dateFrom === "string" ? sp.dateFrom : "";
  const dateTo = typeof sp.dateTo === "string" ? sp.dateTo : "";
  const assignedToId =
    typeof sp.assignedToId === "string" ? sp.assignedToId : "";

  const where = {
    deletedAt: null,
    ...(query.status !== "ALL"
      ? { status: query.status as InquiryStatus }
      : {}),
    ...(typeFilter === "WEDDING" || typeFilter === "GENERAL"
      ? { type: typeFilter as InquiryType }
      : {}),
    ...(assignedToId ? { assignedToId } : {}),
    ...(dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
    ...(query.q
      ? {
          OR: [
            { fullName: { contains: query.q, mode: "insensitive" as const } },
            { email: { contains: query.q, mode: "insensitive" as const } },
            { phone: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items, groupedStatuses, staff, retentionSetting] =
    await Promise.all([
      db.inquiry.count({ where }),
      db.inquiry.findMany({
        where,
        orderBy: { [query.sort]: query.dir },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: { assignedTo: { select: { id: true, name: true } } },
      }),
      db.inquiry.groupBy({
        by: ["status"],
        where: { deletedAt: null },
        _count: { _all: true },
      }),
      db.adminUser.findMany({
        where: { isActive: true },
        select: { id: true, name: true },
      }),
      db.siteSetting.findUnique({ where: { key: "inquiry_retention" } }),
    ]);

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

  const retentionDays =
    ((retentionSetting?.value as { retentionDays?: number }) ?? {})
      .retentionDays ?? 365;

  const exportParams = new URLSearchParams();
  if (query.q) exportParams.set("q", query.q);
  if (query.status !== "ALL") exportParams.set("status", query.status);
  if (typeFilter !== "ALL") exportParams.set("type", typeFilter);
  if (dateFrom) exportParams.set("dateFrom", dateFrom);
  if (dateTo) exportParams.set("dateTo", dateTo);
  if (assignedToId) exportParams.set("assignedToId", assignedToId);

  const exportHref = `/api/admin/inquiries/export?${exportParams.toString()}`;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));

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
        activeStatus={query.status}
        searchQuery={query.q}
        exportHref={exportHref}
        canExport={can(user, "export", "inquiries")}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Badge variant="neutral">
          Page {query.page} of {totalPages} ({total} matching)
        </Badge>

        <form
          action={async (fd: FormData) => {
            "use server";
            const days = Number(fd.get("retentionDays") ?? "365");
            await saveInquiryRetentionAction(days);
          }}
          className="flex items-center gap-2 text-xs"
        >
          <label htmlFor="retention-days" className="text-dark-espresso-muted">
            Retention (days):
          </label>
          <Input
            id="retention-days"
            name="retentionDays"
            type="number"
            defaultValue={retentionDays}
            className="w-24"
          />
          <button type="submit" className={buttonClasses({ variant: "ghost" })}>
            Save
          </button>
        </form>
      </div>
    </div>
  );
}

import { NextResponse } from "next/server";
import type { InquiryStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";

const ALL_STATUSES: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "CONSULTATION_SCHEDULED",
  "PROPOSAL_SENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

export async function GET() {
  const perm = await requireApiPermission("inquiries", "READ");
  if (!perm.ok) return perm.response;

  const now = new Date();
  const [
    newInquiries,
    unassignedInquiries,
    followUpsDue,
    upcomingEvents,
    grouped,
  ] = await Promise.all([
    db.inquiry.count({ where: { status: "NEW", deletedAt: null } }),
    db.inquiry.count({ where: { assignedToId: null, deletedAt: null } }),
    db.inquiry.count({
      where: {
        status: { in: ["NEW", "CONTACTED", "PROPOSAL_SENT"] },
        deletedAt: null,
      },
    }),
    db.inquiry.findMany({
      where: {
        eventDate: { gte: now },
        status: { not: "CANCELLED" },
        deletedAt: null,
      },
      orderBy: { eventDate: "asc" },
      take: 5,
      select: {
        id: true,
        fullName: true,
        eventType: true,
        eventDate: true,
        status: true,
      },
    }),
    db.inquiry.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
  ]);

  const byStatus: Record<InquiryStatus, number> = {
    NEW: 0,
    CONTACTED: 0,
    CONSULTATION_SCHEDULED: 0,
    PROPOSAL_SENT: 0,
    CONFIRMED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };
  for (const row of grouped) {
    if (ALL_STATUSES.includes(row.status)) {
      byStatus[row.status] = row._count._all;
    }
  }

  return NextResponse.json({
    role: "INQUIRY_MANAGER",
    newInquiries,
    unassignedInquiries,
    followUpsDue,
    upcomingEvents: upcomingEvents.map((ev) => ({
      id: ev.id,
      fullName: ev.fullName,
      eventType: ev.eventType,
      eventDate: ev.eventDate ? ev.eventDate.toISOString() : "",
      status: ev.status,
    })),
    byStatus,
  });
}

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
  const perm = await requireApiPermission("users", "READ");
  if (!perm.ok) return perm.response;

  const [
    activeUsers,
    newInquiries,
    unassignedInquiries,
    publishedPages,
    draftPages,
    publishedPortfolios,
    mediaAwaitingApproval,
    pendingTestimonials,
    failedLogins24h,
    groupedInquiries,
    recentLogs,
  ] = await Promise.all([
    db.adminUser.count({ where: { isActive: true } }),
    db.inquiry.count({ where: { status: "NEW", deletedAt: null } }),
    db.inquiry.count({ where: { assignedToId: null, deletedAt: null } }),
    db.page.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    db.page.count({ where: { status: "DRAFT", deletedAt: null } }),
    db.portfolioProject.count({
      where: { status: "PUBLISHED", deletedAt: null },
    }),
    db.mediaAsset.count({
      where: { clientApproved: false, deletedAt: null },
    }),
    db.testimonial.count({
      where: {
        deletedAt: null,
        OR: [{ approved: false }, { consentGiven: false }],
      },
    }),
    db.auditLog.count({
      where: {
        action: { in: ["LOGIN_FAILED", "LOGIN_LOCKED"] },
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    }),
    db.inquiry.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        actor: { select: { name: true, role: true } },
      },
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
  for (const row of groupedInquiries) {
    if (ALL_STATUSES.includes(row.status)) {
      byStatus[row.status] = row._count._all;
    }
  }

  return NextResponse.json({
    role: "SUPER_ADMIN",
    activeUsers,
    newInquiries,
    unassignedInquiries,
    publishedPages,
    draftPages,
    publishedPortfolios,
    mediaAwaitingApproval,
    pendingTestimonials,
    failedLogins24h,
    byStatus,
    recentActivity: recentLogs.map((l) => ({
      id: l.id,
      action: l.action,
      entity: l.entity,
      entityId: l.entityId,
      actorName: l.actor?.name ?? "System",
      actorRole: l.actor?.role ?? null,
      createdAt: l.createdAt.toISOString(),
    })),
  });
}

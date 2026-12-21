import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { InquiryDetailManager } from "@/components/admin/InquiryDetailManager";

export default async function AdminInquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "inquiries");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;

  const [inquiry, staff] = await Promise.all([
    db.inquiry.findUnique({
      where: { id },
      include: {
        notes: {
          orderBy: { createdAt: "desc" },
          include: { author: { select: { name: true } } },
        },
        statusHistory: {
          orderBy: { createdAt: "desc" },
          include: { changedBy: { select: { name: true } } },
        },
      },
    }),
    db.adminUser.findMany({
      where: { isActive: true },
      select: { id: true, name: true, role: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!inquiry || inquiry.deletedAt) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-dark-espresso text-3xl font-medium">
          Inquiry Details
        </h1>
        <Link
          href="/admin/inquiries"
          className="text-royal-wine text-sm font-medium hover:underline"
        >
          ← Back to Inquiries
        </Link>
      </div>

      <InquiryDetailManager
        staff={staff}
        inquiry={{
          id: inquiry.id,
          type: inquiry.type,
          status: inquiry.status,
          fullName: inquiry.fullName,
          email: inquiry.email,
          phone: inquiry.phone,
          eventType: inquiry.eventType,
          eventDate: inquiry.eventDate
            ? inquiry.eventDate.toISOString().slice(0, 10)
            : null,
          eventLocation: inquiry.eventLocation,
          preferredVenue: inquiry.preferredVenue,
          guestCountRange: inquiry.guestCountRange,
          ceremonyType: inquiry.ceremonyType,
          services: inquiry.services,
          budgetRange: inquiry.budgetRange,
          message: inquiry.message,
          locale: inquiry.locale,
          assignedToId: inquiry.assignedToId,
          createdAt: inquiry.createdAt.toISOString(),
          notes: inquiry.notes.map((n) => ({
            id: n.id,
            body: n.body,
            authorName: n.author.name,
            createdAt: n.createdAt.toISOString(),
          })),
          history: inquiry.statusHistory.map((h) => ({
            id: h.id,
            fromStatus: h.fromStatus,
            toStatus: h.toStatus,
            note: h.note,
            changedByName: h.changedBy?.name ?? "Public Form",
            createdAt: h.createdAt.toISOString(),
          })),
        }}
      />
    </div>
  );
}
